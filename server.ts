import net from "net"
import readline from "readline"
import { RESPDecoder } from "./src/resp"

const map = new Map<string,string>()
const server = net.createServer((socket)=>{
  let buffer=""
  socket.on("data",(data:Buffer)=>{
    buffer+=data
    try{
      const decode = new RESPDecoder(buffer)

      const {command,key,value}= decode.decode()

      console.log(command,key,value)
      if(!command || !key || !value){
        return;
      }
      socket.write(command)
      console.log("reached here")
      if(command=="SET"){
          if(!key || !value){
            socket.write("ERR invalid keys")
            return;
          }

          map.set(key,value)
          socket.write("command set successfully")
      }
      else if(command=="GET"){
        if(!key){
          socket.write("key is not present")
          return;
        }
        const val = map.get(key)
        if(!val){
          socket.write("couldn't find the get")
          return;
        }
        socket.write(`$${val.length}\r\n${val}\r\n`)
      }
    }catch(err){
      console.error("error in decoding data")
    }
  })
})

server.listen(6379,()=>{
  console.log("mini redis running")
})
