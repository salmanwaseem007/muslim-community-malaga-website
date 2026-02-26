import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface FAQ {
    id: bigint;
    question: string;
    order: bigint;
    answerES: string;
    answer: string;
    questionES: string;
}
export interface ExportData {
    stripePaymentLinks: StripePaymentLinks;
    supportCategories: Array<SupportCategory>;
    privacyPolicyContent: PrivacyPolicyContent;
    aboutOurMissionContent: AboutOurMissionContent;
    nextNewsId: bigint;
    faqs: Array<FAQ>;
    legalEntityDetails: LegalEntityDetails;
    nextFaqId: bigint;
    aboutUsContent: AboutUsContent;
    missionContent: MissionContent;
    carouselImages: Array<CarouselImage>;
    newsItems: Array<NewsItem>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface PrivacyPolicyContent {
    contentES: string;
    content: string;
}
export interface NewsItem {
    id: bigint;
    status: Variant_published_draft;
    title: string;
    contentES: string;
    content: string;
    publishDate: bigint;
    pdfMetadata?: PDFMetadata;
    titleES: string;
}
export interface AboutUsContent {
    contentES: string;
    content: string;
}
export interface BankDetails {
    concept: string;
    iban: string;
    bankName?: string;
    bicSwift?: string;
    accountHolder: string;
}
export interface CarouselImage {
    id: string;
    order: bigint;
    blob: ExternalBlob;
    uploadTimestamp: bigint;
    filename: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface AboutOurMissionContent {
    mosqueProjectES: string;
    ourMission: string;
    ourMissionES: string;
    mosqueProject: string;
}
export interface StripePaymentLinks {
    twentyEurLink: string;
    fiftyEurLink: string;
    customLink: string;
    tenEurLink: string;
}
export interface HomePageData {
    supportCategories: Array<SupportCategory>;
    paymentLinks: StripePaymentLinks;
    legalEntityDetails: LegalEntityDetails;
    carouselImages: Array<CarouselImage>;
    aboutOurMission: AboutOurMissionContent;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface CookiePreferences {
    consentStatus: string;
    analytical: boolean;
    marketing: boolean;
    timestamp: bigint;
    functional: boolean;
}
export interface PDFMetadata {
    blob: ExternalBlob;
    filename: string;
    uploadDate: bigint;
}
export interface PaginatedNewsResult {
    pageSize: bigint;
    currentPage: bigint;
    totalPages: bigint;
    newsItems: Array<NewsItem>;
    totalRecords: bigint;
}
export interface SupportCategory {
    id: bigint;
    title: string;
    descriptionES: string;
    order: bigint;
    description: string;
    emoji: string;
    titleES: string;
}
export interface LegalEntityDetails {
    linkedin?: string;
    taxId: string;
    tiktok?: string;
    twitter?: string;
    bankDetails: BankDetails;
    instagram?: string;
    name: string;
    contactPerson: string;
    email: string;
    whatsappNumber: string;
    facebook?: string;
    youtube?: string;
    phoneNumber: string;
    location: string;
    telegram?: string;
    coordinates: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface UserApprovalInfo {
    status: ApprovalStatus;
    principal: Principal;
}
export interface SessionMetadata {
    sessionUrl: string;
    userPrincipal?: Principal;
    timestamp: bigint;
    donationAmount: bigint;
    requestBody: string;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface MissionContent {
    missionStatement: string;
    sacredSpace: string;
    mosqueProjectDescription: string;
    education: string;
    community: string;
}
export interface UserProfile {
    name: string;
}
export enum ApprovalStatus {
    pending = "pending",
    approved = "approved",
    rejected = "rejected"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_published_draft {
    published = "published",
    draft = "draft"
}
export interface backendInterface {
    addFAQ(question: string, answer: string, order: bigint, questionES: string, answerES: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createNewsItem(title: string, titleES: string, content: string, contentES: string, status: Variant_published_draft, pdfMetadata: PDFMetadata | null): Promise<NewsItem>;
    deleteCarouselImage(id: string): Promise<void>;
    deleteFAQ(id: bigint): Promise<void>;
    deleteNewsItem(id: bigint): Promise<void>;
    demoteUser(user: Principal): Promise<void>;
    exportData(): Promise<ExportData>;
    getAboutOurMissionContent(): Promise<AboutOurMissionContent>;
    getAboutUsContent(): Promise<AboutUsContent>;
    getAllSessionMetadata(): Promise<Array<SessionMetadata>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCarouselImages(): Promise<Array<CarouselImage>>;
    getCookiePreferences(): Promise<CookiePreferences | null>;
    getFAQs(): Promise<Array<FAQ>>;
    getHomePageData(): Promise<HomePageData>;
    getLegalEntityDetails(): Promise<LegalEntityDetails>;
    getMissionContent(): Promise<MissionContent>;
    getNewsItemById(id: bigint): Promise<NewsItem | null>;
    getNewsItemsPaginated(page: bigint, pageSize: bigint, includeDrafts: boolean): Promise<PaginatedNewsResult>;
    getPrivacyPolicyContent(): Promise<PrivacyPolicyContent>;
    getPublishedNewsBatch(limit: bigint, offset: bigint): Promise<Array<NewsItem>>;
    getPublishedNewsCount(): Promise<bigint>;
    getStripeConfiguration(): Promise<StripeConfiguration | null>;
    getStripePaymentLinks(): Promise<StripePaymentLinks>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getSupportCategories(): Promise<Array<SupportCategory>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    hasCookiePreferences(): Promise<boolean>;
    importData(data: ExportData): Promise<void>;
    initializeAccessControl(): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    isCallerApproved(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    listApprovals(): Promise<Array<UserApprovalInfo>>;
    promoteUser(user: Principal): Promise<void>;
    reorderCarouselImages(newOrder: Array<string>): Promise<void>;
    requestApproval(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveCookiePreferences(preferences: CookiePreferences): Promise<void>;
    setApproval(user: Principal, status: ApprovalStatus): Promise<void>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateAboutOurMissionContent(content: AboutOurMissionContent): Promise<void>;
    updateAboutUsContent(content: string, contentES: string): Promise<void>;
    updateFAQ(id: bigint, question: string, answer: string, order: bigint, questionES: string, answerES: string): Promise<void>;
    updateLegalEntityDetails(details: LegalEntityDetails): Promise<void>;
    updateMissionContent(content: MissionContent): Promise<void>;
    updateNewsItem(id: bigint, title: string, titleES: string, content: string, contentES: string, status: Variant_published_draft, pdfMetadata: PDFMetadata | null): Promise<NewsItem>;
    updatePrivacyPolicyContent(content: string, contentES: string): Promise<void>;
    updateStripePaymentLinks(links: StripePaymentLinks): Promise<void>;
    updateSupportCategories(categories: Array<SupportCategory>): Promise<void>;
    uploadCarouselImage(id: string, order: bigint, filename: string, blob: ExternalBlob): Promise<void>;
}
