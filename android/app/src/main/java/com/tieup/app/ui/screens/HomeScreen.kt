package com.tieup.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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

// Color Palette matching Web App
val DeepNavy = Color(0xFF1A3C6E)
val SaffronGold = Color(0xFFF7A800)
val BgLight = Color(0xFFF8F9FC)
val CardBorder = Color(0xFFE5E7EB)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    role: String = "Entrepreneur",
    onNavigateToExplore: () -> Unit,
    onNavigateToDealRoom: () -> Unit,
    onNavigateToVerification: () -> Unit,
    onNavigateToAi: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "TieUP INDIA",
                            fontWeight = FontWeight.Bold,
                            color = Color.White,
                            fontSize = 20.sp
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Surface(
                            color = SaffronGold,
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text(
                                text = role.uppercase(),
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = DeepNavy
                            )
                        }
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(containerColor = DeepNavy)
            )
        },
        floatingActionButton = {
            FloatingActionButton(
                onClick = onNavigateToAi,
                containerColor = SaffronGold,
                contentColor = DeepNavy
            ) {
                Text("AI 💡", fontWeight = FontWeight.Bold)
            }
        }
    ) { paddingValues ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .background(BgLight)
                .padding(paddingValues)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Profile & Trust Header
            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = DeepNavy),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onNavigateToVerification() }
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = "Rajesh Kumar",
                                    color = Color.White,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = "Trust Score: 78/100 (TRUSTED TIER)",
                                    color = SaffronGold,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Surface(
                                color = Color(0x33FFFFFF),
                                shape = RoundedCornerShape(8.dp)
                            ) {
                                Text(
                                    text = "Level 5 ✓",
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }

                        Spacer(modifier = Modifier.height(10.dp))
                        Text(
                            text = "DPDP Act Compliant • 7-Level Verification in progress",
                            color = Color.LightGray,
                            fontSize = 11.sp
                        )
                    }
                }
            }

            // Quick Stats Row
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    StatCard(
                        modifier = Modifier.weight(1f),
                        label = "Active Deals",
                        value = "1",
                        badge = "1 Proposal"
                    )
                    StatCard(
                        modifier = Modifier.weight(1f),
                        label = "Investor Matches",
                        value = "14",
                        badge = "92% Fit"
                    )
                }
            }

            // Action Grid
            item {
                Text(
                    text = "BCI Ecosystem Hub",
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                    color = DeepNavy
                )
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    ActionCard(
                        modifier = Modifier.weight(1f),
                        title = "Explore Deals",
                        subtitle = "Find startups & term sheets",
                        icon = "🚀",
                        onClick = onNavigateToExplore
                    )
                    ActionCard(
                        modifier = Modifier.weight(1f),
                        title = "Deal Room",
                        subtitle = "Milestones & NDA",
                        icon = "💼",
                        onClick = onNavigateToDealRoom
                    )
                }
            }

            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    ActionCard(
                        modifier = Modifier.weight(1f),
                        title = "7-Lvl Trust",
                        subtitle = "Govt ID & Credibility",
                        icon = "🛡️",
                        onClick = onNavigateToVerification
                    )
                    ActionCard(
                        modifier = Modifier.weight(1f),
                        title = "AI ASSISTANT",
                        subtitle = "Co-founder & Pitch Advisor",
                        icon = "💡",
                        onClick = onNavigateToAi
                    )
                }
            }

            // Recent Deal Notification
            item {
                Text(
                    text = "Active Deal In Progress",
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold,
                    color = DeepNavy
                )
            }

            item {
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable { onNavigateToDealRoom() }
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "KrishiVeda AI Term Sheet",
                                fontWeight = FontWeight.Bold,
                                color = DeepNavy,
                                fontSize = 15.sp
                            )
                            Surface(
                                color = Color(0xFFE6F4EA),
                                shape = RoundedCornerShape(6.dp)
                            ) {
                                Text(
                                    text = "In Review",
                                    color = Color(0xFF1E8E3E),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Investment: ₹2,50,00,000 for 12.5% Equity • Milestone 1 ready for approval",
                            fontSize = 12.sp,
                            color = Color.DarkGray
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun StatCard(modifier: Modifier = Modifier, label: String, value: String, badge: String) {
    Card(
        modifier = modifier,
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(text = label, fontSize = 11.sp, color = Color.Gray)
            Spacer(modifier = Modifier.height(4.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(text = value, fontSize = 22.sp, fontWeight = FontWeight.Bold, color = DeepNavy)
                Surface(
                    color = SaffronGold.copy(alpha = 0.2f),
                    shape = RoundedCornerShape(6.dp)
                ) {
                    Text(
                        text = badge,
                        color = DeepNavy,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun ActionCard(modifier: Modifier = Modifier, title: String, subtitle: String, icon: String, onClick: () -> Unit) {
    Card(
        modifier = modifier.clickable { onClick() },
        colors = CardDefaults.cardColors(containerColor = Color.White),
        shape = RoundedCornerShape(12.dp)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Text(text = icon, fontSize = 24.sp)
            Spacer(modifier = Modifier.height(8.dp))
            Text(text = title, fontWeight = FontWeight.Bold, color = DeepNavy, fontSize = 14.sp)
            Text(text = subtitle, fontSize = 11.sp, color = Color.Gray)
        }
    }
}
