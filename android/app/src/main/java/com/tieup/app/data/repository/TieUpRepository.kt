package com.tieup.app.data.repository

import com.tieup.app.data.api.ApiClient
import com.tieup.app.data.model.*

class TieUpRepository {
    private val api = ApiClient.apiService

    // Mock verification fallback
    val mockVerificationLevels = listOf(
        VerificationLevelItem(1, "Level 1 – Email verified", "verified", "2026-03-10"),
        VerificationLevelItem(2, "Level 2 – Phone OTP verified", "verified", "2026-03-10"),
        VerificationLevelItem(3, "Level 3 – Identity / KYC document uploaded + admin reviewed", "verified", "2026-03-11"),
        VerificationLevelItem(4, "Level 4 – PAN / Aadhaar status confirmed", "verified", "2026-03-12"),
        VerificationLevelItem(5, "Level 5 – Business / Company registration verified", "verified", "2026-03-15"),
        VerificationLevelItem(6, "Level 6 – Education / Skill / Employment verified", "pending", null),
        VerificationLevelItem(7, "Level 7 – Authorized financial credibility indicator", "unverified", null)
    )

    // Mock businesses fallback
    val mockBusinesses = listOf(
        BusinessIdea(
            id = "1",
            ownerId = "u1",
            title = "KrishiVeda AI - Smart Precision Irrigation",
            category = "AgriTech",
            stage = "growth",
            details = BusinessDetails(
                problem = "Water scarcity and high power tariff for small farmers in Maharashtra & Punjab.",
                solution = "Solar powered LoRaWAN soil moisture probes + AI crop scheduling via WhatsApp chatbot.",
                requiredInvestment = "₹2,50,00,000",
                expectedRevenue = "₹8,40,00,000",
                businessModel = "Hardware lease + SaaS subscription per acre."
            ),
            owner = BusinessOwner(
                name = "Rajesh Kumar",
                location = "Pune, Maharashtra",
                trustScore = TrustScore(score = 78, tier = "Trusted")
            )
        ),
        BusinessIdea(
            id = "2",
            ownerId = "u2",
            title = "BharatHealth Tele-Clinics for Tier-3",
            category = "Healthcare",
            stage = "MVP",
            details = BusinessDetails(
                problem = "Lack of specialist doctors in semi-urban India.",
                solution = "Micro-clinics run by trained nurses connecting directly with AI diagnostics & super-specialists.",
                requiredInvestment = "₹1,20,00,000",
                expectedRevenue = "₹4,10,00,000",
                businessModel = "Pay-per-consultation + diagnostic lab test margins."
            ),
            owner = BusinessOwner(
                name = "Dr. Ananya Sharma",
                location = "Indore, Madhya Pradesh",
                trustScore = TrustScore(score = 85, tier = "Elite")
            )
        ),
        BusinessIdea(
            id = "3",
            ownerId = "u3",
            title = "EcoLogix EV Micro-Delivery Fleet",
            category = "CleanTech",
            stage = "scale",
            details = BusinessDetails(
                problem = "High carbon emissions and diesel fuel expenses for last-mile grocery delivery.",
                solution = "Custom swappable battery EV trikes deployed to quick-commerce dark stores.",
                requiredInvestment = "₹5,00,00,000",
                expectedRevenue = "₹18,00,00,000",
                businessModel = "B2B fleet rental contract per kilometre."
            ),
            owner = BusinessOwner(
                name = "Vikram Aditya",
                location = "Bengaluru, Karnataka",
                trustScore = TrustScore(score = 92, tier = "Elite")
            )
        )
    )

    suspend fun getBusinesses(category: String? = null, stage: String? = null, search: String? = null): List<BusinessIdea> {
        return try {
            val response = api.getBusinesses(category, stage, search)
            if (response.isSuccessful && response.body() != null) {
                response.body()!!.businesses
            } else {
                filterMockBusinesses(category, stage, search)
            }
        } catch (e: Exception) {
            filterMockBusinesses(category, stage, search)
        }
    }

    private fun filterMockBusinesses(category: String?, stage: String?, search: String?): List<BusinessIdea> {
        return mockBusinesses.filter { b ->
            (category.isNullOrBlank() || b.category.equals(category, ignoreCase = true)) &&
            (stage.isNullOrBlank() || b.stage.equals(stage, ignoreCase = true)) &&
            (search.isNullOrBlank() || b.title.contains(search, ignoreCase = true) || (b.details.problem?.contains(search, ignoreCase = true) == true))
        }
    }

    suspend fun getVerificationStatus(userId: String): VerificationStatusResponse {
        return try {
            val response = api.getVerificationStatus(userId)
            if (response.isSuccessful && response.body() != null) {
                response.body()!!
            } else {
                VerificationStatusResponse(
                    success = true,
                    userId = userId,
                    trustScore = TrustScore(score = 78, tier = "Trusted"),
                    levels = mockVerificationLevels
                )
            }
        } catch (e: Exception) {
            VerificationStatusResponse(
                success = true,
                userId = userId,
                trustScore = TrustScore(score = 78, tier = "Trusted"),
                levels = mockVerificationLevels
            )
        }
    }

    suspend fun askAi(prompt: String): String {
        return try {
            val response = api.askAiChat(AiChatRequest(prompt = prompt))
            if (response.isSuccessful && response.body()?.reply != null) {
                response.body()!!.reply
            } else {
                getFallbackAiReply(prompt)
            }
        } catch (e: Exception) {
            getFallbackAiReply(prompt)
        }
    }

    private fun getFallbackAiReply(prompt: String): String {
        return when {
            prompt.contains("pitch", ignoreCase = true) ->
                "### 💡 Pitch Deck Recommendation for Indian Investors\n" +
                "1. **TAM / SAM**: Specify state-wise market size in Crores (₹ INR).\n" +
                "2. **Unit Economics**: Clearly explain customer acquisition cost (CAC) vs Lifetime Value (LTV).\n" +
                "3. **Regulatory**: Highlight DPDP Act compliance and DPIIT Startup recognition."
            prompt.contains("verification", ignoreCase = true) || prompt.contains("trust", ignoreCase = true) ->
                "### 🛡️ Trust Score Acceleration Guide\n" +
                "Moving from **Trusted Tier (78/100)** to **Elite Tier (85+)** requires:\n" +
                "- Completing Level 6 (Educational/Employment Credential verification).\n" +
                "- Uploading GSTIN / audited financials for Level 7 credit assurance."
            else ->
                "### 🇮🇳 TieUP AI Advisory\n" +
                "Based on current DPIIT regulations and startup funding dynamics:\n\n" +
                "- Ensure your term sheet includes standard bilateral non-disclosure provisions.\n" +
                "- Keep milestone-driven escrow disbursement schedules ready for angel investors."
        }
    }
}
