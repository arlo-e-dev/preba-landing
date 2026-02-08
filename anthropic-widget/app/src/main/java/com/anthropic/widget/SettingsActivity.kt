package com.anthropic.widget

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.os.Bundle
import android.widget.*
import androidx.appcompat.app.AppCompatActivity
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager

class SettingsActivity : AppCompatActivity() {

    private lateinit var apiKeyInput: EditText
    private lateinit var intervalSpinner: Spinner
    private lateinit var saveButton: Button
    private lateinit var testButton: Button
    private lateinit var statusText: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_settings)

        apiKeyInput = findViewById(R.id.api_key_input)
        intervalSpinner = findViewById(R.id.interval_spinner)
        saveButton = findViewById(R.id.save_button)
        testButton = findViewById(R.id.test_button)
        statusText = findViewById(R.id.status_text)

        setupIntervalSpinner()
        loadSettings()

        saveButton.setOnClickListener {
            saveSettings()
        }

        testButton.setOnClickListener {
            testConnection()
        }
    }

    private fun setupIntervalSpinner() {
        val intervals = arrayOf("15 minutes", "30 minutes", "1 hour", "2 hours")
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, intervals)
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        intervalSpinner.adapter = adapter
    }

    private fun loadSettings() {
        val prefs = getSharedPreferences(AnthropicWidget.PREFS_NAME, Context.MODE_PRIVATE)
        
        val apiKey = prefs.getString(AnthropicWidget.PREF_API_KEY, "")
        apiKeyInput.setText(apiKey)
        
        val intervalMinutes = prefs.getLong(AnthropicWidget.PREF_UPDATE_INTERVAL, 15L)
        val spinnerPosition = when (intervalMinutes) {
            15L -> 0
            30L -> 1
            60L -> 2
            120L -> 3
            else -> 0
        }
        intervalSpinner.setSelection(spinnerPosition)
    }

    private fun saveSettings() {
        val apiKey = apiKeyInput.text.toString().trim()
        
        if (apiKey.isEmpty()) {
            Toast.makeText(this, "Please enter an API key", Toast.LENGTH_SHORT).show()
            return
        }

        val intervalMinutes = when (intervalSpinner.selectedItemPosition) {
            0 -> 15L
            1 -> 30L
            2 -> 60L
            3 -> 120L
            else -> 15L
        }

        val prefs = getSharedPreferences(AnthropicWidget.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().apply {
            putString(AnthropicWidget.PREF_API_KEY, apiKey)
            putLong(AnthropicWidget.PREF_UPDATE_INTERVAL, intervalMinutes)
            apply()
        }

        // Trigger immediate update
        val workRequest = OneTimeWorkRequestBuilder<UpdateWorker>().build()
        WorkManager.getInstance(this).enqueue(workRequest)

        // Update widget
        updateWidget()

        Toast.makeText(this, "Settings saved", Toast.LENGTH_SHORT).show()
        statusText.text = "Saved! Widget will update shortly."
    }

    private fun testConnection() {
        val apiKey = apiKeyInput.text.toString().trim()
        
        if (apiKey.isEmpty()) {
            Toast.makeText(this, "Please enter an API key", Toast.LENGTH_SHORT).show()
            return
        }

        statusText.text = "Testing connection..."
        testButton.isEnabled = false

        Thread {
            val apiService = ApiService(this)
            val result = apiService.fetchUsageData(apiKey)
            
            runOnUiThread {
                testButton.isEnabled = true
                result.fold(
                    onSuccess = { data ->
                        statusText.text = "✓ Connected! Balance: $${String.format("%.2f", data.balance)}"
                    },
                    onFailure = { error ->
                        statusText.text = "✗ Error: ${error.message}"
                    }
                )
            }
        }.start()
    }

    private fun updateWidget() {
        val appWidgetManager = AppWidgetManager.getInstance(this)
        val thisWidget = ComponentName(this, AnthropicWidget::class.java)
        val appWidgetIds = appWidgetManager.getAppWidgetIds(thisWidget)
        
        for (appWidgetId in appWidgetIds) {
            AnthropicWidget.updateAppWidget(this, appWidgetManager, appWidgetId)
        }
    }
}
