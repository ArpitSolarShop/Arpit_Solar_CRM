import {
  WebSocketServer,
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' } })
export class SheetsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  handleConnection(client: any) {
    console.log('Sheets Client connected:', client.id);
  }

  handleDisconnect(client: any) {
    console.log('Sheets Client disconnected:', client.id);
  }

  broadcastUpdate(event: string, data: any) {
    this.server.emit(event, data);
  }
}
