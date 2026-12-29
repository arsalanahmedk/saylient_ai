/* SaylientAI side panel entrypoint.
 * Initialises the three views in the same order the classic
 * scripts loaded before the restructure: chat, call, login gate.
 * The login gate locks the panel until sign-in; chat reads the
 * page only while unlocked and open; call listening starts only
 * on an explicit Start press. */
import { initChat } from './views/chat';
import { initCall } from './views/call';
import { initLogin } from './views/login';

initChat();
initCall();
initLogin();
