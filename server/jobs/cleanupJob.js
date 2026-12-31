// =============================================================
//  Daily cleanup cron – removes abandoned pending purchases
//  older than 24 hours. Schedule is configurable via
//  CRON_SCHEDULE (default: every day at 02:00).
// =============================================================
const cron   = require('node-cron');
const { query } = require('../config/db');

// Runs the cleanup once – also usable manually.
async function runCleanup() {
  const startedAt = new Date();

  // Delete pending purchases older than 24 hours (abandoned checkouts)
  const result = await query(
    `DELETE FROM purchases
     WHERE status = 'pending'
       AND created_at < NOW() - INTERVAL '24 hours'`
  );
  const removedPending = result.rowCount || 0;

  // Signed URLs are generated on demand and expire in 60 s, so there
  // are no URL rows to purge. We keep a cleanup_logs table so the job
  // can record each run for the admin to review.
  let loggedRuns = 0;
  try {
    await query(
      `INSERT INTO cleanup_logs (ran_at, removed_pending)
       VALUES ($1, $2)`,
      [startedAt.toISOString(), removedPending]
    );
    loggedRuns = 1;
  } catch (e) {
    // Table might not exist yet – degrade gracefully, keep the count of
    // pending rows we cleaned as the headline number.
    console.warn('cleanup log insert skipped:', e.message);
  }

  console.log(
    `[cleanup] ${startedAt.toISOString()} – removed ${removedPending} abandoned pending purchase(s).`
  );

  return { removedPending };
}

// Registers the schedule. Falls back to 02:00 daily if the env
// variable is missing or malformed.
function startCleanupJob() {
  const schedule = process.env.CRON_SCHEDULE || '0 2 * * *';

  if (!cron.validate(schedule)) {
    console.warn(`⚠️ Invalid CRON_SCHEDULE "${schedule}" – using default 0 2 * * *`);
    return cron.schedule('0 2 * * *', runCleanup);
  }

  console.log(`⏰ Cleanup cron scheduled: "${schedule}"`);
  return cron.schedule(schedule, runCleanup);
}

module.exports = { startCleanupJob, runCleanup };
