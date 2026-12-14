package com.tieup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tieup.app.data.repository.TieUpRepository
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AIAssistantScreen(repository: TieUpRepository = remember { TieUpRepository() }) {
    var prompt by remember { mutableStateOf("") }
    var responseText by remember { mutableStateOf<String?>(null) }
    var isThinking by remember { mutableStateOf(false) }
    val coroutineScope = rememberCoroutineScope()

    val quickPrompts = listOf(
        "Evaluate my pitch deck",
        "How to improve Trust Score to Elite?",
        "Standard Term Sheet equity norms",
        "DPIIT startup tax exemption steps"
    )

    fun submitQuestion(query: String) {
        if (query.isBlank()) return
        prompt = query
        isThinking = true
        coroutineScope.launch {
            val reply = repository.askAi(query)
            responseText = reply
            isThinking = false
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("TieUP Claude AI Advisor", color = Color.White, fontWeight = FontWeight.Bold) },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DeepNavy)
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(BgLight)
                .padding(padding)
                .padding(16.dp)
                .verticalScroll(rememberScrollState())
        ) {
            Surface(
                color = Color(0xFFFFF8E6),
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "⚠️ Disclaimer: Informational guidance only. Not formal financial or legal advice under SEBI/DPIIT guidelines.",
                    color = Color(0xFF92400E),
                    fontSize = 11.sp,
                    lineHeight = 15.sp,
                    modifier = Modifier.padding(10.dp)
                )
            }

            Spacer(modifier = Modifier.height(16.dp))

            Text("Suggested Inquiries", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = DeepNavy)
            Spacer(modifier = Modifier.height(6.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                quickPrompts.forEach { q ->
                    SuggestionChip(
                        onClick = { submitQuestion(q) },
                        label = { Text(q, fontSize = 12.sp) }
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            OutlinedTextField(
                value = prompt,
                onValueChange = { prompt = it },
                label = { Text("Ask AI advisor about deal terms, pitch, due diligence...") },
                modifier = Modifier.fillMaxWidth(),
                minLines = 3,
                maxLines = 5,
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = DeepNavy,
                    unfocusedBorderColor = CardBorder,
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White
                )
            )

            Spacer(modifier = Modifier.height(12.dp))

            Button(
                onClick = { submitQuestion(prompt) },
                enabled = !isThinking && prompt.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = SaffronGold),
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                if (isThinking) {
                    CircularProgressIndicator(modifier = Modifier.size(20.dp), color = DeepNavy, strokeWidth = 2.dp)
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Consulting Claude AI...", color = DeepNavy, fontWeight = FontWeight.Bold)
                } else {
                    Text("Ask Claude AI Advisor 💡", color = DeepNavy, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            responseText?.let { text ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                color = DeepNavy,
                                shape = RoundedCornerShape(6.dp)
                            ) {
                                Text(
                                    text = "AI RESPONSE",
                                    color = Color.White,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = text,
                            fontSize = 14.sp,
                            color = DeepNavy,
                            lineHeight = 20.sp
                        )
                    }
                }
            }
        }
    }
}
