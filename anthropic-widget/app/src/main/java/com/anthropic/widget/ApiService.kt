package com.anthropic.widget

import android.content.Context
import android.util.Log
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import javax.net.ssl.HttpsURLConnection

class ApiService(private val context: Context) {

    data class UsageData(
        val balance: Float,
        val usage: Float,
        val tokensInput: Long,
        val tokensOutput: Long
    )

    fun fetchUsageData(apiKey: String): Result<UsageData> {
        return try {
            val url = URL(API_ENDPOINT)
            val connection = url.openConnection() as HttpsURLConnection
            
            connection.apply {
                requestMethod = "GET"
                setRequestProperty("x-api-key", apiKey)
                setRequestProperty("anthropic-version", API_VERSION)
                setRequestProperty("Content-Type", "application/json")
                connectTimeout = 15000
                readTimeout = 15000
                doInput = true
            }

            val responseCode = connection.responseCode
            
            if (responseCode == HttpURLConnection.HTTP_OK) {
                val response = BufferedReader(InputStreamReader(connection.inputStream))
                    .use { it.readText() }
                
                val jsonObject = JSONObject(response)
                
                // Parse balance
                val balanceObj = jsonObject.optJSONObject("balance")
                val balance = balanceObj?.optString("amount", "0")?.toFloatOrNull() ?: 0f
                
                // Parse usage
                val usageObj = jsonObject.optJSONObject("usage")
                val thisMonthObj = usageObj?.optJSONObject("this_month")
                val usage = thisMonthObj?.optString("amount", "0")?.toFloatOrNull() ?: 0f
                val tokensInput = thisMonthObj?.optLong("tokens_input", 0L) ?: 0L
                val tokensOutput = thisMonthObj?.optLong("tokens_output", 0L) ?: 0L
                
                connection.disconnect()
                
                Result.success(UsageData(balance, usage, tokensInput, tokensOutput))
            } else {
                val errorStream = connection.errorStream
                val errorMessage = if (errorStream != null) {
                    BufferedReader(InputStreamReader(errorStream)).use { it.readText() }
                } else {
                    "HTTP $responseCode"
                }
                
                connection.disconnect()
                
                val friendlyError = when (responseCode) {
                    401 -> "Invalid API key"
                    429 -> "Rate limited"
                    500, 502, 503 -> "API unavailable"
                    else -> "Error: $responseCode"
                }
                
                Log.e(TAG, "API error: $errorMessage")
                Result.failure(Exception(friendlyError))
            }
        } catch (e: Exception) {
            Log.e(TAG, "Network error", e)
            Result.failure(Exception("Network error"))
        }
    }

    companion object {
        private const val TAG = "ApiService"
        private const val API_ENDPOINT = "https://api.anthropic.com/v1/organization/usage"
        private const val API_VERSION = "2023-06-01"
    }
}
