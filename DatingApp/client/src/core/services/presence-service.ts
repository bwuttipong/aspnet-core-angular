import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { ToastService } from './toast-service';
import { HubConnection, HubConnectionState } from '@microsoft/signalr/dist/esm/HubConnection';
import { HubConnectionBuilder } from '@microsoft/signalr/dist/esm/HubConnectionBuilder';
import { User } from '../../types/user';

@Service()
export class PresenceService {
    private hubUrl = environment.hubUrl;
    private toast = inject(ToastService);
    private accessToken = '';
    hubConnection?: HubConnection;
    onlineUsers = signal<string[]>([]);

    createHubConnection(user: User) {
        this.accessToken = user.token;

        if (this.hubConnection && this.hubConnection.state !== HubConnectionState.Disconnected) {
            return;
        }

        this.hubConnection = new HubConnectionBuilder()
            .withUrl(this.hubUrl + 'presence', {
                accessTokenFactory: () => this.accessToken
            })
            .withAutomaticReconnect()
            .build();

        this.hubConnection.on('UserOnline', userId => {
            this.onlineUsers.update(users => [...users, userId])
        });

        this.hubConnection.on('UserOffline', userId => {
            this.onlineUsers.update(users => users.filter(x => x !== userId))
        });

        this.hubConnection.on('GetOnlineUsers', (userIds: string[]) => {
            this.onlineUsers.set(userIds);
        });

        this.hubConnection.start()
            .catch(error => console.log(error));
    }

    stopHubConnection() {

        if (this.hubConnection?.state !== HubConnectionState.Disconnected) {
            this.hubConnection?.stop()
                .catch(error => console.log(error));
        }

    }
}
