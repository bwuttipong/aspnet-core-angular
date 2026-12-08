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

        this.hubConnection.on('UserOnline', (username: string) => {
            this.toast.success(username + ' has connected');
        });

        this.hubConnection.on('UserOffline', (username: string) => {
            this.toast.info(username + ' has disconnected');
        });

        this.hubConnection.on('GetOnlineUsers', (users: string[]) => {
            this.onlineUsers.set(users);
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
