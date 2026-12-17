// Share the exact decoded HTML between native builds and offline tests.
const {gunzipSync}=require('node:zlib');
module.exports=function unpack(html){
  const match=html.match(/<script type="application\/octet-stream" id="payload">([A-Za-z0-9+/=]+)<\/script>/);
  if(!match)throw Error('Missing offline HTML payload');
  return gunzipSync(Buffer.from(match[1],'base64')).toString('utf8');
};
