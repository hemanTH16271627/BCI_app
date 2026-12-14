package com.tieup.app.data.api

import com.tieup.app.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface TieUpApiService {

    // Auth
    @POST("auth/login")
    suspend fun login(@Body request: AuthRequest): Response<AuthResponse>

    @POST("auth/register")
    suspend fun register(@Body request: AuthRequest): Response<AuthResponse>

    // Businesses
    @GET("businesses")
    suspend fun getBusinesses(
        @Query("category") category: String? = null,
        @Query("stage") stage: String? = null,
        @Query("search") search: String? = null
    ): Response<BusinessListResponse>

    @POST("businesses")
    suspend fun createBusiness(@Body idea: BusinessIdea): Response<Map<String, Any>>

    // Deal Rooms
    @GET("deal-rooms/{id}")
    suspend fun getDealRoom(@Path("id") id: String): Response<DealRoomResponse>

    // Verification & Trust
    @GET("verification/status/{userId}")
    suspend fun getVerificationStatus(@Path("userId") userId: String): Response<VerificationStatusResponse>

    // Claude AI Advisor
    @POST("ai/chat")
    suspend fun askAiChat(@Body request: AiChatRequest): Response<AiChatResponse>
}
