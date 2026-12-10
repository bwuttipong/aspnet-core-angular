import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { LoginCreds, RegisterCreds, User } from '../../types/user';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LikesService } from './likes-service';
import { PresenceService } from './presence-service';

@Service()
export class AccountService {
    private http = inject(HttpClient);
    private likesService = inject(LikesService);
    private presenceService = inject(PresenceService);
    currentUser = signal<User | null>(null);
    private baseUrl = environment.apiUrl;

    register(creds: RegisterCreds) {
        return this.http.post<User>(this.baseUrl + 'account/register', creds, 
            {withCredentials: true}).pipe(
            tap(user => {
                if (user) {
                    this.setCurrentUser(user);
                    this.startRefreshTokenInterval();
                }
            })
        );
    }

    refrshToken() {
        return this.http.post<User>(this.baseUrl + 'account/refresh-token', {}, 
            {withCredentials: true});
    }

    startRefreshTokenInterval() {
        setInterval(() => {
            this.http.post<User>(this.baseUrl + 'account/refresh-token', {}, 
            {withCredentials: true}).subscribe({
                next: user =>{
                    this.setCurrentUser(user);
                },
                error: () => {
                    this.logout();
                }
            });
        }, 5 * 60 * 1000); // 10 * 1000 10 seconds, 5 * 60 * 1000 5 minutes
    }

    login(creds: LoginCreds) {
        return this.http.post<User>(this.baseUrl + 'account/login', creds, 
            {withCredentials: true}).pipe(
            tap(user => {
                if (user) {
                    this.setCurrentUser(user);
                    this.startRefreshTokenInterval();
                }
            })
        );
    }

    setCurrentUser(user: User) {
        user.roles = this.getRolesFromToken(user);
        localStorage.setItem('user', JSON.stringify(user))
        this.currentUser.set(user)
        this.likesService.getLikeIds();

        this.presenceService.createHubConnection(user);
    }

    logout(){
        this.http.post(this.baseUrl + 'account/logout', {}, {withCredentials: true}).subscribe({
            next: () => {
                // localStorage.removeItem('user');
                localStorage.removeItem('filters');
                this.likesService.clearLikeIds();
                this.currentUser.set(null);
                this.presenceService.stopHubConnection();
            }
        });
    }

    private getRolesFromToken(user: User): string[] {
        const payload = user.token.split('.')[1];
        const decoded = atob(payload);
        const jsonPayload = JSON.parse(decoded);
        return Array.isArray(jsonPayload.role) ? jsonPayload.role : [jsonPayload.role];
    } 
}
