package expo.modules.workoutlive

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Bundle
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// One ongoing notification while a workout runs: the rest countdown (a system chronometer, so it keeps
// counting with the app in the background), the current and next exercise, and progress through the
// routine. It asks Android 16+ to promote it to a Live Update, which is what shows it in the status bar
// chip, on the lock screen and on the always-on display. Older Android shows a normal notification.
// A second, separate notification ("today") shows the day's calories, goal and protein the same way,
// for the person who wants their home screen widget's numbers on the always-on display too.
class WorkoutLiveModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val manager: NotificationManager
    get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

  override fun definition() = ModuleDefinition {
    Name("WorkoutLive")

    // endAt: end of the rest in ms since 1970 (0 = not resting). total 0 = no progress bar.
    Function("show") { title: String, text: String, endAt: Double, done: Int, total: Int, channelName: String ->
      show(title, text, endAt.toLong(), done, total, channelName)
    }

    Function("hide") {
      manager.cancel(NOTIFICATION_ID)
    }

    // percent: progress to the calorie goal, 0-100, or -1 for no bar.
    Function("showToday") { title: String, text: String, percent: Int, channelName: String ->
      showToday(title, text, percent, channelName)
    }

    Function("hideToday") {
      manager.cancel(TODAY_NOTIFICATION_ID)
    }
  }

  // LOW: no sound or buzz on every update; Live Updates only need it above MIN.
  private fun ensureChannel(id: String, name: String) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      if (manager.getNotificationChannel(id) == null) {
        val channel = NotificationChannel(id, name, NotificationManager.IMPORTANCE_LOW)
        channel.setShowBadge(false)
        manager.createNotificationChannel(channel)
      }
    }
  }

  private fun baseBuilder(channelId: String, title: String, text: String): Notification.Builder {
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(context, channelId)
    } else {
      @Suppress("DEPRECATION")
      Notification.Builder(context)
    }
    builder
      .setSmallIcon(R.drawable.workout_live_icon)
      .setContentTitle(title)
      .setContentText(text)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .setCategory(Notification.CATEGORY_PROGRESS)
      .setVisibility(Notification.VISIBILITY_PUBLIC)
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
    if (launch != null) {
      launch.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
      builder.setContentIntent(PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT))
    }
    // Notification.EXTRA_REQUEST_PROMOTED_ONGOING (Android 16): request a Live Update. Ignored by older versions.
    val extras = Bundle()
    extras.putBoolean("android.requestPromotedOngoing", true)
    builder.addExtras(extras)
    return builder
  }

  private fun showToday(title: String, text: String, percent: Int, channelName: String) {
    ensureChannel(TODAY_CHANNEL_ID, channelName)
    val builder = baseBuilder(TODAY_CHANNEL_ID, title, text).setShowWhen(false)
    if (percent >= 0) {
      val value = percent.coerceIn(0, 100)
      if (Build.VERSION.SDK_INT >= 36) {
        builder.setStyle(Notification.ProgressStyle().setProgressSegments(listOf(Notification.ProgressStyle.Segment(100))).setProgress(value))
      } else {
        builder.setProgress(100, value, false)
      }
    }
    manager.notify(TODAY_NOTIFICATION_ID, builder.build())
  }

  private fun show(title: String, text: String, endAt: Long, done: Int, total: Int, channelName: String) {
    ensureChannel(CHANNEL_ID, channelName)
    val builder = baseBuilder(CHANNEL_ID, title, text)

    if (endAt > System.currentTimeMillis()) {
      builder.setWhen(endAt).setShowWhen(true).setUsesChronometer(true)
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
        builder.setChronometerCountDown(true)
      }
    } else {
      builder.setShowWhen(false)
    }

    if (total > 0) {
      if (Build.VERSION.SDK_INT >= 36) {
        // One segment per exercise, filled up to the ones saved.
        val segments = List(total) { Notification.ProgressStyle.Segment(1) }
        builder.setStyle(Notification.ProgressStyle().setProgressSegments(segments).setProgress(done))
      } else {
        builder.setProgress(total, done, false)
      }
    }

    manager.notify(NOTIFICATION_ID, builder.build())
  }

  companion object {
    private const val CHANNEL_ID = "workout-live"
    private const val NOTIFICATION_ID = 4711
    private const val TODAY_CHANNEL_ID = "today-summary"
    private const val TODAY_NOTIFICATION_ID = 4712
  }
}
