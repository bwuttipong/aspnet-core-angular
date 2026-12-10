import { Component, effect, ElementRef, inject, OnDestroy, OnInit, signal, ViewChild } from '@angular/core';
import { MemberService } from '../../../core/services/member-service';
import { Message } from '../../../types/Message';
import { MessageService } from '../../../core/services/message-service';
import { DatePipe } from '@angular/common';
import { TimeAgoPipe } from '../../../core/pipes/time-ago-pipe';
import { FormsModule } from '@angular/forms';
import { PresenceService } from '../../../core/services/presence-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  imports: [DatePipe, TimeAgoPipe, FormsModule],
  selector: 'app-member-messages',
  styleUrl: './member-messages.css',
  templateUrl: './member-messages.html',
})
export class MemberMessages implements OnInit, OnDestroy {
  @ViewChild('messageEndRef') messageEndRef!: ElementRef;
  protected messageService = inject(MessageService);
  private memberService = inject(MemberService);
  protected presenceService = inject(PresenceService);
  private route = inject(ActivatedRoute);
  // protected messages = signal<Message[]>([]);
  protected messageContent = '';

  constructor() {
    effect(() => {
      const currentMessages = this.messageService.messageThread(); //this.messages();
      if (currentMessages.length > 0) {
        this.scrollToBottom();
      }
    })
  }

  ngOnInit(): void {
    // this.loadMessage();
    this.route.parent?.paramMap.subscribe({
      next: params => {
        const otherUserId = params.get('id');
        if(!otherUserId) throw new Error('Cannot connec to hub');
        this.messageService.createHubConnection(otherUserId);
      }
    });
  }

/*
  loadMessage() {
    const memberId = this.memberService.member()?.id;

    if (memberId) {
      this.messageService.getMessageThread(memberId).subscribe({
        next: messages => this.messages.set(messages.map(message => ({
          ...message,
          currentUserSender: message.senderId != memberId
        }))),
        // complete: () => this.scrollToBottom()
      });
    }
  }
*/
  sendMessage() {
    const recipientId = this.memberService.member()?.id;
    if(!recipientId) return;
    // this.messageService.sendMessage(recipientId, this.messageContent).subscribe({
    //   next: message => {
    //     this.messages.update(messages => {
    //       message.currentUserSender = true;
    //       return [...messages, message]
    //     });
    //     this.messageContent = '';
    //   }
    // });

    this.messageService.sendMessage(recipientId, this.messageContent)?.then(() => {
      this.messageContent = '';
    })
  }

  scrollToBottom() {
    setTimeout(() => {
      if (this.messageEndRef) {
        this.messageEndRef.nativeElement.scrollIntoView({behavior: 'smooth'});
      }
    })
  }

  ngOnDestroy(): void {
    this.messageService.stopHubConnection();
  }  
}
