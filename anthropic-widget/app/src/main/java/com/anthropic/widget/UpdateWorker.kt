package com.anthropic.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.util.Log
import androidx.work.Worker
import androidx.work.WorkerParameters

class UpdateWorker(
    context: Context,
    params: WorkerParameters
) : Worker(context, params) {

    override fun doWork(): Result {
        Log.d(TAG, "Starting widget update")
        
        val prefs = applicationContext.getSharedPreferences(
            AnthropicWidget.PREFS_NAME,
            Context.MODE_PRIVATE
        )
        
        val apiKey = prefs.getString(AnthropicWidget.PREF_API_KEY, null)
        
        if (apiKey.isNullOrEmpty()) {
            Log.d(TAG, "No API key configured, skipping update")
            return Result.success()
        }
        
        val apiService = ApiService(applicationContext)
        val result = apiService.fetchUsageData(apiKey)
        
        result.fold(
            onSuccess = { data ->
                Log.d(TAG, "API fetch successful: balance=${data.balance}, usage=${data.usage}")
                
                prefs.edit().apply {
                    putFloat(AnthropicWidget.PREF_BALANCE, data.balance)
                    putFloat(AnthropicWidget.PREF_USAGE, data.usage)
                    putLong(AnthropicWidget.PREF_TOKENS_IN, data.tokensInput)
                    putLong(AnthropicWidget.PREF_TOKENS_OUT, data.tokensOutput)
                    putLong(AnthropicWidget.PREF_LAST_UPDATE, System.currentTimeMillis())
                    remove(AnthropicWidget.PREF_ERROR)
                    apply()
                }
                
                updateWidget()
                return Result.success()
            },
            onFailure = { error ->
                Log.e(TAG, "API fetch failed: ${error.message}")
                
                prefs.edit().apply {
                    putString(AnthropicWidget.PREF_ERROR, error.message)
                    apply()
                }
                
                updateWidget()
                return Result.retry()
            }
        )
    }

    private fun updateWidget() {
        val appWidgetManager = AppWidgetManager.getInstance(applicationContext)
        val thisWidget = ComponentName(applicationContext, AnthropicWidget::class.java)
        val appWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget)
        
        for (appWidgetId in appWidgetIds) {
            AnthropicWidget.updateAppWidget(applicationContext, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        private const val TAG = "UpdateWorker"
    }
}
