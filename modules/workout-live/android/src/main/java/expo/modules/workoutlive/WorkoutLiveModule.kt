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
  }

  private fun show(title: String, text: String, endAt: Long, done: Int, total: Int, channelName: String) {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      if (manager.getNotificationChannel(CHANNEL_ID) == null) {
        // LOW: no sound or buzz on every update; Live Updates only need it above MIN.
        val channel = NotificationChannel(CHANNEL_ID, channelName, NotificationManager.IMPORTANCE_LOW)
        channel.setShowBadge(false)
        manager.createNotificationChannel(channel)
      }
    }
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(context, CHANNEL_ID)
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

    // Notification.EXTRA_REQUEST_PROMOTED_ONGOING (Android 16): request a Live Update. Ignored by older versions.
    val extras = Bundle()
    extras.putBoolean("android.requestPromotedOngoing", true)
    builder.addExtras(extras)

    manager.notify(NOTIFICATION_ID, builder.build())
  }

  companion object {
    private const val CHANNEL_ID = "workout-live"
    private const val NOTIFICATION_ID = 4711
  }
}
