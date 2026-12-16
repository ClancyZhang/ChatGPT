// A short, memory-only lease for a single image calibration. It never changes
// the sensor feed or manual alignment. Times use the caller's monotonic clock.
const VisionSession = (() => {
  const defaults = {maxAgeMs:8000,maxMotionDeg:4,maxCaptureMotionDeg:1,maxLatencyMs:1500};
  const copyFrame = frame => frame && {
    right:frame.right.slice(),up:frame.up.slice(),forward:frame.forward.slice(),
    az:frame.az,alt:frame.alt
  };
  function create(options={}){
    const policy={...defaults,...options};
    let sequence=0,pending=null,lease=null,status={phase:'idle',reason:'',result:null};
    const snapshot = context => ({key:context.key,now:context.now,frame:copyFrame(context.frame)});
    function clear(reason=''){
      sequence++;pending=lease=null;
      status={phase:reason?'fallback':'idle',reason,result:null};
    }
    const isCurrent = ticket => pending!==null && pending.ticket===ticket;
    function fail(ticket,reason,result=null){
      if(!isCurrent(ticket))return false;
      pending=lease=null;status={phase:'fallback',reason,result};return false;
    }
    function mismatch(saved,context,maxAge,maxMotion){
      if(!context.valid || saved.key!==context.key)return 'context_changed';
      if(!Number.isFinite(context.now) || context.now<saved.now || context.now-saved.now>maxAge)return 'expired';
      const movement=Pointing.frameDistance(saved.frame,context.frame);
      if(!Number.isFinite(movement) || movement>maxMotion)return 'moved';
      return '';
    }
    function begin(context){
      clear();
      if(!context.valid || !Number.isFinite(context.now) || !Number.isFinite(Pointing.frameDistance(context.frame,context.frame))){
        status={phase:'fallback',reason:'not_ready',result:null};return null;
      }
      const ticket=sequence;
      pending={...snapshot(context),ticket};status={phase:'working',reason:'',result:null};
      return ticket;
    }
    // Refresh to the pose read in the video-frame callback, after checking that
    // the phone did not move while waiting for that frame.
    function capture(ticket,context){
      if(!isCurrent(ticket))return false;
      const reason=mismatch(pending,context,policy.maxLatencyMs,policy.maxCaptureMotionDeg);
      if(reason)return fail(ticket,reason);
      pending={...snapshot(context),ticket};return true;
    }
    function complete(ticket,result,context){
      if(!isCurrent(ticket))return false;
      const reason=mismatch(pending,context,policy.maxLatencyMs,policy.maxCaptureMotionDeg);
      if(reason)return fail(ticket,reason);
      if(!result || !result.accepted)return fail(ticket,result?.reason||'no_match',result);
      // Defense at the integration boundary: an incomplete or non-finite
      // solution must not reach the renderer, even if a solver reports success.
      const correction=Pointing.frameDistance(pending.frame,result.frame);
      if(!Number.isFinite(correction) || correction>12.00001 ||
         !Number.isFinite(result.confidence) || result.confidence<.68 || result.confidence>1 ||
         !Number.isInteger(result.inliers) || result.inliers<6 ||
         !Number.isFinite(result.rmsPx) || result.rmsPx<0 || result.rmsPx>2 ||
         !Number.isFinite(result.focalScale) || result.focalScale<.9 || result.focalScale>1.1){
        return fail(ticket,'invalid_solution');
      }
      lease={key:pending.key,now:pending.now,prior:pending.frame,solved:copyFrame(result.frame),result};
      pending=null;status={phase:'corrected',reason:'matched',result};return true;
    }
    function current(context){
      if(!lease)return null;
      const reason=mismatch({...lease,frame:lease.prior},context,policy.maxAgeMs,policy.maxMotionDeg);
      if(reason){clear(reason);return null}
      return lease;
    }
    return {begin,capture,complete,fail,clear,current,isCurrent,
      get status(){return status},get policy(){return {...policy}}};
  }
  return {create};
})();
