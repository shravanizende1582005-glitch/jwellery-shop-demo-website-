const session = require("express-session");

const SESSION_PATH = "_privateAdminSessions";

class FirebaseSessionStore extends session.Store {
  constructor(database) {
    super();
    this.sessions = database.ref(SESSION_PATH);
  }

  get(sessionId, callback) {
    this.sessions
      .child(sessionId)
      .once("value")
      .then((snapshot) => {
        const record = snapshot.val();
        if (!record || record.expiresAt <= Date.now()) {
          if (record) {
            this.sessions.child(sessionId).remove().catch((error) => {
              console.error("Unable to remove an expired admin session.", error);
            });
          }
          callback(null, null);
          return;
        }
        callback(null, record.session);
      })
      .catch(callback);
  }

  set(sessionId, sessionData, callback) {
    this.sessions
      .child(sessionId)
      .set({
        session: sessionData,
        expiresAt: this.expiryFor(sessionData),
      })
      .then(() => callback && callback(null))
      .catch((error) => callback && callback(error));
  }

  touch(sessionId, sessionData, callback) {
    this.sessions
      .child(sessionId)
      .update({ expiresAt: this.expiryFor(sessionData) })
      .then(() => callback && callback(null))
      .catch((error) => callback && callback(error));
  }

  destroy(sessionId, callback) {
    this.sessions
      .child(sessionId)
      .remove()
      .then(() => callback && callback(null))
      .catch((error) => callback && callback(error));
  }

  expiryFor(sessionData) {
    const cookieExpiry = Date.parse(sessionData.cookie?.expires || "");
    return Number.isFinite(cookieExpiry)
      ? cookieExpiry
      : Date.now() + 8 * 60 * 60 * 1000;
  }
}

module.exports = { FirebaseSessionStore };
