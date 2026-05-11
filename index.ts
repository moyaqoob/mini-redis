import bun from "bun"
import net from "net"

class Redis{
  store:Map<string,string>;
  port:number;
  host:string
  constructor(){
    this.store = new Map()
    this.port =6379;
    this.host = "127.0.0.1";
  }
  createClient(){
    const server = net.createServer((socket) => {
      console.log("Client connected");

      socket.on("data", (data) => {
        console.log(data.toString());

        socket.write("hello from server");
      });

      socket.on("end", () => {
        console.log("Client disconnected");
      });
    })

    server.listen(6379, "0.0.0.0", () => {
      console.log("TCP server running on port 6379");
    })
  }
  set(){
    
  }
}
