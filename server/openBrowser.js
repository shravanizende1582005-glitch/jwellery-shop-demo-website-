const open = require("open");

function openBrowserOnListening(server, url, { opener = open, logger = console } = {}) {
  let hasOpened = false;
  const openOnce = () => {
    if (hasOpened) return;
    hasOpened = true;
    Promise.resolve()
      .then(() => opener(url))
      .catch((error) => {
        logger.error("Unable to open the website in the default browser.", error);
      });
  };

  server.once("listening", openOnce);
  if (server.listening) openOnce();
}

module.exports = { openBrowserOnListening };
