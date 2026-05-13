import net from "net"

interface Input{
  command:string
  key:string
  value:string
}

const map = new Map<string,string>();
const server = net.createServer((socket)=>{
  socket.on("data",(data)=>{
    while(true){
      const input = data.toString().trim()
      const [command,key,value] = input.split(" ")
      if(command=="SET"){
          if(!key || !value){
            socket.write("ERR invalid keys")
            return;
          }
          map.set(key,value)
      }
      socket.write("ok\n")

    }
  })
})

server.listen(6379,()=>{
  console.log("mini redis running")
})
