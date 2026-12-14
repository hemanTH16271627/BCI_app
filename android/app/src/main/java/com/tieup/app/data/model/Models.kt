package com.tieup.app.data.model

import com.google.gson.annotations.SerializedName

enum class UserRole {
    @SerializedName("entrepreneur") ENTREPRENEUR,
    @SerializedName("investor") INVESTOR,
    @SerializedName("resource_provider") RESOURCE_PROVIDER,
    @SerializedName("job_seeker") JOB_SEEKER,
    @SerializedName("admin") ADMIN
}

enum class TrustTier {
    @SerializedName("Basic") BASIC,
    @SerializedName("Verified") VERIFIED,
    @SerializedName("Trusted") TRUSTED,
    @SerializedName("Elite") ELITE
}

data class TrustScore(
    val score: Int = 50,
    val tier: String = "Verified",
    @SerializedName("last_calculated") val lastCalculated: String? = null
)

data class User(
    val id: String,
    val email: String,
    val role: String,
    val phone: String? = null
)

data class Profile(
    @SerializedName("user_id") val userId: String,
    val name: String,
    val location: String = "India",
    val bio: String? = null,
    @SerializedName("photo_url") val photoUrl: String? = null,
    val trustScore: TrustScore? = null
)

data class BusinessDetails(
    val problem: String? = null,
    val solution: String? = null,
    @SerializedName("business_model") val businessModel: String? = null,
    @SerializedName("required_investment") val requiredInvestment: String? = null,
    @SerializedName("expected_revenue") val expectedRevenue: String? = null,
    @SerializedName("expected_profit") val expectedProfit: String? = null,
    @SerializedName("pitch_deck_url") val pitchDeckUrl: String? = null,
    @SerializedName("resources_needed") val resourcesNeeded: List<String> = emptyList(),
    @SerializedName("team_needed") val teamNeeded: List<String> = emptyList()
)

data class BusinessOwner(
    val name: String,
    val location: String,
    @SerializedName("photo_url") val photoUrl: String? = null,
    val trustScore: TrustScore? = null
)

data class BusinessIdea(
    val id: String,
    @SerializedName("owner_id") val ownerId: String,
    val title: String,
    val category: String,
    val stage: String,
    val status: String = "active",
    @SerializedName("views_count") val viewsCount: Int = 0,
    val details: BusinessDetails = BusinessDetails(),
    val owner: BusinessOwner? = null
)

data class BusinessListResponse(
    val success: Boolean,
    val count: Int,
    val businesses: List<BusinessIdea>
)

data class DealTerms(
    @SerializedName("investment_amount") val investmentAmount: String,
    @SerializedName("equity_percentage") val equityPercentage: String,
    @SerializedName("nda_signed") val ndaSigned: Boolean = true,
    val documents: List<String> = emptyList()
)

data class DealMilestone(
    val id: String,
    @SerializedName("deal_room_id") val dealRoomId: String,
    val title: String,
    val description: String? = null,
    val status: String = "pending", // "pending", "in_progress", "completed"
    val order: Int = 1
)

data class DealRoom(
    val id: String,
    @SerializedName("conversation_id") val conversationId: String,
    @SerializedName("business_id") val businessId: String,
    val parties: List<String> = emptyList(),
    val status: String = "active",
    val terms: DealTerms
)

data class DealRoomResponse(
    val success: Boolean,
    val dealRoom: DealRoom,
    val business: BusinessIdea? = null,
    val milestones: List<DealMilestone> = emptyList()
)

data class VerificationLevelItem(
    val level: Int,
    val title: String,
    val status: String, // "verified", "pending", "unverified"
    @SerializedName("verified_at") val verifiedAt: String? = null
)

data class VerificationStatusResponse(
    val success: Boolean,
    val userId: String,
    val trustScore: TrustScore,
    val levels: List<VerificationLevelItem>
)

data class AiChatRequest(
    val prompt: String,
    val context: String? = null
)

data class AiChatResponse(
    val success: Boolean,
    val role: String? = null,
    val reply: String,
    val error: String? = null
)

data class AuthRequest(
    val email: String,
    val password: String,
    val role: String? = null,
    val name: String? = null
)

data class AuthResponse(
    val success: Boolean,
    val token: String? = null,
    val user: User? = null,
    val error: String? = null
)
