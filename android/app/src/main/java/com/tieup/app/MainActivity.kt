package com.tieup.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.tieup.app.ui.screens.*

sealed class Screen(val route: String, val title: String, val icon: String) {
    object Home : Screen("home", "Home", "🏠")
    object Explore : Screen("explore", "Deals", "🚀")
    object DealRoom : Screen("deal_room", "Deal Room", "💼")
    object Verification : Screen("verification", "Trust", "🛡️")
    object AIAssistant : Screen("ai_assistant", "AI Advisor", "💡")
}

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val navController = rememberNavController()
            val navBackStackEntry by navController.currentBackStackEntryAsState()
            val currentRoute = navBackStackEntry?.destination?.route

            val items = listOf(
                Screen.Home,
                Screen.Explore,
                Screen.DealRoom,
                Screen.Verification,
                Screen.AIAssistant
            )

            Scaffold(
                bottomBar = {
                    NavigationBar(
                        containerColor = DeepNavy,
                        contentColor = Color.White
                    ) {
                        items.forEach { screen ->
                            val isSelected = currentRoute == screen.route
                            NavigationBarItem(
                                selected = isSelected,
                                onClick = {
                                    navController.navigate(screen.route) {
                                        popUpTo(navController.graph.findStartDestination().id) {
                                            saveState = true
                                        }
                                        launchSingleTop = true
                                        restoreState = true
                                    }
                                },
                                icon = {
                                    Text(
                                        text = screen.icon,
                                        fontSize = if (isSelected) 20.sp else 16.sp
                                    )
                                },
                                label = {
                                    Text(
                                        text = screen.title,
                                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                                        color = if (isSelected) SaffronGold else Color.LightGray,
                                        fontSize = 11.sp
                                    )
                                },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = SaffronGold,
                                    unselectedIconColor = Color.LightGray,
                                    indicatorColor = DeepNavy
                                )
                            )
                        }
                    }
                }
            ) { paddingValues ->
                NavHost(
                    navController = navController,
                    startDestination = Screen.Home.route,
                    modifier = Modifier.padding(paddingValues)
                ) {
                    composable(Screen.Home.route) {
                        HomeScreen(
                            onNavigateToExplore = { navController.navigate(Screen.Explore.route) },
                            onNavigateToDealRoom = { navController.navigate(Screen.DealRoom.route) },
                            onNavigateToVerification = { navController.navigate(Screen.Verification.route) },
                            onNavigateToAi = { navController.navigate(Screen.AIAssistant.route) }
                        )
                    }

                    composable(Screen.Explore.route) {
                        ExploreBusinessesScreen(
                            onSelectBusiness = { business ->
                                navController.navigate(Screen.DealRoom.route)
                            }
                        )
                    }

                    composable(Screen.DealRoom.route) {
                        DealRoomScreen(
                            onBack = { navController.popBackStack() }
                        )
                    }

                    composable(Screen.Verification.route) {
                        VerificationScreen()
                    }

                    composable(Screen.AIAssistant.route) {
                        AIAssistantScreen()
                    }
                }
            }
        }
    }
}
