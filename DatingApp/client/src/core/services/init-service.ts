import { inject, Service } from '@angular/core';
import { AccountService } from './account-service';
import { of, tap } from 'rxjs';
import { LikesService } from './likes-service';

@Service()
export class InitService {
    private accountService = inject(AccountService);
    private likesService = inject(LikesService);
    Init() {
        return this.accountService.refrshToken().pipe(
            tap(user => {
                if (user) {
                    // this.accountService.currentUser.set(user);
                    // this.likesService.getLikeIds();
                    this.accountService.setCurrentUser(user);
                    this.accountService.startRefreshTokenInterval();
                }
            })
        )
        // const userString = localStorage.getItem('user');
        // if (!userString) return of(null);
        // const user = JSON.parse(userString);

        // return of(null);
    }
}
