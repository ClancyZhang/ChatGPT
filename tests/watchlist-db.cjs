'use strict';
// A narrow IndexedDB test double for Node. Each open creates a new connection.
// Delay commits by a turn so resolving on get/put instead of complete is observable.
module.exports=function watchlistDB(){
  let tail=Promise.resolve(),value;
  const factory={
    open(){
      const request={result:{
        close(){},
        transaction(name,mode){
          if(name!=='lists'||!['readonly','readwrite'].includes(mode))throw Error('Unexpected transaction');
          let aborted=false,next,read;
          const tx={
            abort(){aborted=true},
            objectStore(){
              return {
                get(key){
                  if(key!=='favourites'||read)throw Error('Unexpected read');
                  return read={};
                },
                put(row,key){
                  if(mode!=='readwrite'||key!=='favourites')throw Error('Unexpected write');
                  if(factory.quota)throw new DOMException('Full','QuotaExceededError');
                  next=structuredClone(row);
                }
              };
            }
          };
          tail=tail.then(async()=>{
            read.result=structuredClone(value);
            read.onsuccess();
            await new Promise(resolve=>setImmediate(resolve));
            if(aborted||(next&&factory.abortCommit))return tx.onabort();
            if(next)value=next;
            tx.oncomplete();
          });
          return tx;
        }
      }};
      queueMicrotask(()=>request.onsuccess());
      return request;
    }
  };
  return factory;
};
