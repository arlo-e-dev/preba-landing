package com.anthropic.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import androidx.work.*
import java.util.concurrent.TimeUnit

class AnthropicWidget : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
        schedulePeriodicUpdate(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        
        if (intent.action == ACTION_REFRESH) {
            // Manual refresh triggered
            val appWidgetManager = AppWidgetManager.getInstance(context)
            val thisWidget = ComponentName(context, AnthropicWidget::class.java)
            val appWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget)
            
            // Trigger immediate update
            val updateIntent = Intent(context, UpdateWorker::class.java)
            OneTimeWorkRequestBuilder<UpdateWorker>().build().let { request ->
                WorkManager.getInstance(context).enqueue(request)
            }
            
            // Show loading state
            for (appWidgetId in appWidgetIds) {
                showLoadingState(context, appWidgetManager, appWidgetId)
            }
        }
    }

    override fun onEnabled(context: Context) {
        schedulePeriodicUpdate(context)
    }

    override fun onDisabled(context: Context) {
        WorkManager.getInstance(context).cancelUniqueWork(WORK_NAME)
    }

    private fun schedulePeriodicUpdate(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val intervalMinutes = prefs.getLong(PREF_UPDATE_INTERVAL, 15L)
        
        val constraints = Constraints.Builder()
            .setRequiredNetworkType(NetworkType.CONNECTED)
            .build()

        val workRequest = PeriodicWorkRequestBuilder<UpdateWorker>(
            intervalMinutes, TimeUnit.MINUTES
        )
            .setConstraints(constraints)
            .setBackoffCriteria(
                BackoffPolicy.EXPONENTIAL,
                PeriodicWorkRequest.MIN_BACKOFF_MILLIS,
                TimeUnit.MILLISECONDS
            )
            .build()

        WorkManager.getInstance(context).enqueueUniquePeriodicWork(
            WORK_NAME,
            ExistingPeriodicWorkPolicy.KEEP,
            workRequest
        )
    }

    private fun showLoadingState(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        val views = RemoteViews(context.packageName, R.layout.widget_layout)
        views.setTextViewText(R.id.status_text, "Refreshing...")
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    companion object {
        const val ACTION_REFRESH = "com.anthropic.widget.ACTION_REFRESH"
        const val WORK_NAME = "anthropic_widget_update"
        const val PREFS_NAME = "AnthropicWidgetPrefs"
        const val PREF_UPDATE_INTERVAL = "update_interval"
        const val PREF_API_KEY = "api_key"
        const val PREF_LAST_UPDATE = "last_update"
        const val PREF_BALANCE = "balance"
        const val PREF_USAGE = "usage"
        const val PREF_TOKENS_IN = "tokens_in"
        const val PREF_TOKENS_OUT = "tokens_out"
        const val PREF_ERROR = "error"

        fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val views = RemoteViews(context.packageName, R.layout.widget_layout)

            // Check if API key is configured
            val apiKey = prefs.getString(PREF_API_KEY, null)
            if (apiKey.isNullOrEmpty()) {
                views.setTextViewText(R.id.balance_text, "Not Configured")
                views.setTextViewText(R.id.usage_text, "Tap to add API key")
                views.setTextViewText(R.id.tokens_text, "")
                views.setTextViewText(R.id.status_text, "")
            } else {
                val error = prefs.getString(PREF_ERROR, null)
                if (error != null) {
                    views.setTextViewText(R.id.balance_text, "Error")
                    views.setTextViewText(R.id.usage_text, error)
                    views.setTextViewText(R.id.tokens_text, "")
                } else {
                    val balance = prefs.getFloat(PREF_BALANCE, 0f)
                    val usage = prefs.getFloat(PREF_USAGE, 0f)
                    val tokensIn = prefs.getLong(PREF_TOKENS_IN, 0L)
                    val tokensOut = prefs.getLong(PREF_TOKENS_OUT, 0L)

                    val percentage = if (balance > 0) (usage / balance * 100).toInt() else 0
                    
                    views.setTextViewText(R.id.balance_text, "Balance: $${String.format("%.2f", balance)}")
                    views.setTextViewText(R.id.usage_text, "Used: $${String.format("%.2f", usage)} ($percentage%)")
                    
                    val totalTokens = tokensIn + tokensOut
                    val tokensFormatted = when {
                        totalTokens >= 1_000_000 -> String.format("%.1fM", totalTokens / 1_000_000.0)
                        totalTokens >= 1_000 -> String.format("%.1fK", totalTokens / 1_000.0)
                        else -> totalTokens.toString()
                    }
                    views.setTextViewText(R.id.tokens_text, "Tokens: $tokensFormatted")
                }

                val lastUpdate = prefs.getLong(PREF_LAST_UPDATE, 0L)
                val minutesAgo = (System.currentTimeMillis() - lastUpdate) / 60000
                val timeText = when {
                    minutesAgo < 1 -> "Just now"
                    minutesAgo < 60 -> "${minutesAgo}m ago"
                    minutesAgo < 1440 -> "${minutesAgo / 60}h ago"
                    else -> "${minutesAgo / 1440}d ago"
                }
                views.setTextViewText(R.id.status_text, "Updated: $timeText 🔄")
            }

            // Set up click to open settings
            val settingsIntent = Intent(context, SettingsActivity::class.java)
            val settingsPendingIntent = PendingIntent.getActivity(
                context, 0, settingsIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_container, settingsPendingIntent)

            // Set up refresh button
            val refreshIntent = Intent(context, AnthropicWidget::class.java).apply {
                action = ACTION_REFRESH
            }
            val refreshPendingIntent = PendingIntent.getBroadcast(
                context, 0, refreshIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.refresh_button, refreshPendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
