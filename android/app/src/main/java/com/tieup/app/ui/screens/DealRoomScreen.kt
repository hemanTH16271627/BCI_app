package com.tieup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DealRoomScreen(
    title: String = "KrishiVeda AI Term Sheet Proposal",
    onBack: () -> Unit
) {
    var milestone1Done by remember { mutableStateOf(true) }
    var milestone2Done by remember { mutableStateOf(false) }
    var milestone3Done by remember { mutableStateOf(false) }
    var termSheetSigned by remember { mutableStateOf(false) }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("BCI Deal Room", color = Color.White, fontWeight = FontWeight.Bold) },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Text("←", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    }
                },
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
            LazyColumn(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                item {
                    Text(
                        text = title,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = DeepNavy
                    )
                }

                // Terms Card
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text("Proposal & Term Sheet", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = DeepNavy)
                            Spacer(modifier = Modifier.height(10.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Column {
                                    Text("Proposed Investment", fontSize = 12.sp, color = Color.Gray)
                                    Text("₹2,50,00,000", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = DeepNavy)
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    Text("Offered Equity", fontSize = 12.sp, color = Color.Gray)
                                    Text("12.5%", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = SaffronGold)
                                }
                            }

                            Divider(modifier = Modifier.padding(vertical = 12.dp), color = CardBorder)

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Surface(
                                    color = Color(0xFFE6F4EA),
                                    shape = RoundedCornerShape(6.dp)
                                ) {
                                    Text(
                                        text = "✓ Bilateral NDA Active",
                                        color = Color(0xFF1E8E3E),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 11.sp,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                                Spacer(modifier = Modifier.width(8.dp))
                                Surface(
                                    color = Color(0xFFFEF3C7),
                                    shape = RoundedCornerShape(6.dp)
                                ) {
                                    Text(
                                        text = "🛡️ Escrow Protected",
                                        color = Color(0xFFD97706),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 11.sp,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                            }
                        }
                    }
                }

                // Milestones & Due Diligence Checklist
                item {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Text("Milestone Execution Schedule", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = DeepNavy)
                            Text("Funding tranches unlock as each milestone is confirmed.", fontSize = 12.sp, color = Color.Gray)

                            Spacer(modifier = Modifier.height(12.dp))

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(
                                    checked = milestone1Done,
                                    onCheckedChange = { milestone1Done = it },
                                    colors = CheckboxDefaults.colors(checkedColor = DeepNavy)
                                )
                                Column {
                                    Text("1. LoRaWAN IoT Pilot & Safety Tests", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                    Text("Tranche 1: ₹50,00,000 (Ready for disbursement)", fontSize = 11.sp, color = Color(0xFF1E8E3E))
                                }
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(
                                    checked = milestone2Done,
                                    onCheckedChange = { milestone2Done = it },
                                    colors = CheckboxDefaults.colors(checkedColor = DeepNavy)
                                )
                                Column {
                                    Text("2. Shareholder Agreement & Legal Review", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                    Text("Tranche 2: ₹1,00,00,000", fontSize = 11.sp, color = Color.Gray)
                                }
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(
                                    checked = milestone3Done,
                                    onCheckedChange = { milestone3Done = it },
                                    colors = CheckboxDefaults.colors(checkedColor = DeepNavy)
                                )
                                Column {
                                    Text("3. Expansion across 100 Farmer Cooperatives", fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                    Text("Tranche 3: ₹1,00,00,000", fontSize = 11.sp, color = Color.Gray)
                                }
                            }
                        }
                    }
                }

                // Action Buttons
                item {
                    Button(
                        onClick = { termSheetSigned = true },
                        colors = ButtonDefaults.buttonColors(containerColor = if (termSheetSigned) Color(0xFF1E8E3E) else SaffronGold),
                        shape = RoundedCornerShape(10.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (termSheetSigned) "✓ Term Sheet Digitally Signed" else "Sign Term Sheet via Aadhaar eSign",
                            color = if (termSheetSigned) Color.White else DeepNavy,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }
    }
}
