export const endpoint='https://br-billowing-meadow-bizla245-gallery.compute.c-5.ap-southeast-1.aws.neon.tech/';
export function mediaUrl(item,preview=false,privateView=false){
  if(item.original)return '/temple/'+item.original+(preview||item.kind==='photo'?'.webp':'.mp4');
  if(item.youtube)return preview?'https://i.ytimg.com/vi/'+item.youtube+'/hqdefault.jpg':'https://www.youtube.com/watch?v='+item.youtube;
  return endpoint+(privateView?'admin/':'')+'media/'+item.id+'/'+item.version+'/'+(preview?'preview':'full');
}
export function element(tag,text){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  return node;
}
