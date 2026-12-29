// Request logger: logs METHOD URL STATUS XX.XXms after the response finishes
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(2)}ms`
    );
  });

  next();
}

// Exposes live cartCount and one-time flash messages to every EJS view
function attachLocals(req, res, next) {
  const cart = Array.isArray(req.session.cart) ? req.session.cart : [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + Number(item.qty || 0), 0);
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
}

module.exports = { requestLogger, attachLocals };
