package com.tieup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.tieup.app.data.model.VerificationLevelItem
import com.tieup.app.data.repository.TieUpRepository
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun VerificationScreen(repository: TieUpRepository = remember { TieUpRepository() }) {
    val coroutineScope = rememberCoroutineScope()
    var levels by remember { mutableStateOf<List<VerificationLevelItem>>(emptyList()) }
    var trustScore by remember { mutableStateOf(78) }
    var trustTier by remember { mutableStateOf("Trusted") }
    var isLoading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        val res = repository.getVerificationStatus("u1")
        levels = res.levels
        trustScore = res.trustScore.score
        trustTier = res.trustScore.tier
        isLoading = false
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("7-Level Trust Verification", color = Color.White, fontWeight = FontWeight.Bold) },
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
        ) {
            // Trust Score Summary Card
            Card(
                colors = CardDefaults.cardColors(containerColor = DeepNavy),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text("Current Trust Score", color = Color.LightGray, fontSize = 12.sp)
                            Text(
                                text = "$trustScore / 100",
                                color = SaffronGold,
                                fontSize = 28.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        Surface(
                            color = SaffronGold,
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text(
                                text = "$trustTier TIER",
                                color = DeepNavy,
                                fontWeight = FontWeight.Bold,
                                fontSize = 12.sp,
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))
                    LinearProgressIndicator(
                        progress = { trustScore / 100f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp),
                        color = SaffronGold,
                        trackColor = Color(0x33FFFFFF)
                    )

                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = "🔒 DPDP Act 2023 Compliant • Raw Aadhaar/PAN is NEVER stored • Zero-Knowledge proof badges only.",
                        color = Color.LightGray,
                        fontSize = 11.sp,
                        lineHeight = 15.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Text(
                text = "Verification Pipeline",
                fontSize = 18.sp,
                fontWeight = FontWeight.Bold,
                color = DeepNavy
            )

            Spacer(modifier = Modifier.height(8.dp))

            if (isLoading) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = DeepNavy)
                }
            } else {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(levels) { item ->
                        VerificationLevelRow(item = item) {
                            // On click upload/request
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun VerificationLevelRow(item: VerificationLevelItem, onAction: () -> Unit) {
    val (statusColor, statusBg, statusText) = when (item.status) {
        "verified" -> Triple(Color(0xFF1E8E3E), Color(0xFFE6F4EA), "✓ VERIFIED")
        "pending" -> Triple(Color(0xFFD97706), Color(0xFFFEF3C7), "⏳ IN REVIEW")
        else -> Triple(Color(0xFF6B7280), Color(0xFFF3F4F6), "START VERIFY")
    }

    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                modifier = Modifier.size(36.dp),
                shape = CircleShape,
                color = if (item.status == "verified") DeepNavy else Color(0xFFE5E7EB)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text(
                        text = "L${item.level}",
                        color = if (item.status == "verified") Color.White else Color.DarkGray,
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp
                    )
                }
            }

            Spacer(modifier = Modifier.width(12.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.title,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp,
                    color = DeepNavy
                )
                if (item.verifiedAt != null) {
                    Text(
                        text = "Verified on ${item.verifiedAt}",
                        fontSize = 11.sp,
                        color = Color.Gray
                    )
                }
            }

            Spacer(modifier = Modifier.width(8.dp))

            Surface(
                color = statusBg,
                shape = RoundedCornerShape(8.dp)
            ) {
                Text(
                    text = statusText,
                    color = statusColor,
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp,
                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                )
            }
        }
    }
}
