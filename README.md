# SENJA — Rahsia Kampung
Original browser-based social deduction game for GamingSpace.

## Play
Open index.html via a local static web server (e.g. `python3 -m http.server 8000`).
For GitHub Pages, select Settings → Pages → Deploy from a branch → main / (root).
Once enabled, share the Pages URL. No account is necessary in-game.

Choose a nickname. Practice against bots or create an online room and share the six-character code.
5–10 players including optional bots; play is timed across role reveal, night, day discussion and vote.
The Witness can publicly expose a player's faction once per match; the Keeper cannot defend the same person on consecutive nights. Ties mean no elimination.

## Networking
PeerJS 1.5.5 via jsDelivr and the default PeerJS Cloud signaling service; WebRTC data channels. The host browser runs the game engine and sends personalized snapshots. No backend hosting is required for a prototype. Some networks require TURN; the host must stay connected and an unplugged guest is replaced with a basic bot. Host has access to all secret data, so the prototype is not suitable for competitive or ranked games. Refreshing the host loses the game. No voice chat, matchmaking or persistence. Bot votes/abilities are random, not conversational AI.

For production migration: replace the host-authoritative P2P transport with a server-authoritative WebSocket service, add authentication/rate limits, reconnect, TURN as needed, and persistent rooms. 
## Test
`node test.cjs` runs deterministic core rule checks.
