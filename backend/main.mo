import AccessControl "authorization/access-control";
import UserApproval "user-approval/approval";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import Principal "mo:base/Principal";
import OrderedMap "mo:base/OrderedMap";
import Time "mo:base/Time";
import Debug "mo:base/Debug";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Array "mo:base/Array";
import List "mo:base/List";
import Nat "mo:base/Nat";


actor {
    let storage = Storage.new();
    include MixinStorage(storage);

    // Initialize the user system state
    let accessControlState = AccessControl.initState();
    let approvalState = UserApproval.initState(accessControlState);

    // Initialize auth (first caller becomes admin, others become users)
    public shared ({ caller }) func initializeAccessControl() : async () {
        AccessControl.initialize(accessControlState, caller);
    };

    public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
        AccessControl.getUserRole(accessControlState, caller);
    };

    public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can assign roles");
        };
        AccessControl.assignRole(accessControlState, caller, user, role);
    };

    public query ({ caller }) func isCallerAdmin() : async Bool {
        AccessControl.isAdmin(accessControlState, caller);
    };

    public type UserProfile = {
        name : Text;
        // Other user metadata if needed
    };

    transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
    var userProfiles = principalMap.empty<UserProfile>();

    public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
        if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
            Debug.trap("Unauthorized: Only users can access profiles");
        };
        principalMap.get(userProfiles, caller);
    };

    public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
        if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
            Debug.trap("Unauthorized: Can only view your own profile");
        };
        principalMap.get(userProfiles, user);
    };

    public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
            Debug.trap("Unauthorized: Only users can save profiles");
        };
        userProfiles := principalMap.put(userProfiles, caller, profile);
    };

    // Cookie consent management
    public type CookiePreferences = {
        functional : Bool;
        analytical : Bool;
        marketing : Bool;
        timestamp : Int;
        consentStatus : Text; // "accepted", "rejected", or "custom"
    };

    var cookiePreferences = principalMap.empty<CookiePreferences>();

    // Public function - no authentication required (available to all users including anonymous)
    public shared ({ caller }) func saveCookiePreferences(preferences : CookiePreferences) : async () {
        let updatedPreferences = {
            functional = true; // Always true per spec
            analytical = preferences.analytical;
            marketing = preferences.marketing;
            timestamp = Time.now();
            consentStatus = preferences.consentStatus;
        };
        cookiePreferences := principalMap.put(cookiePreferences, caller, updatedPreferences);
    };

    // Public function - no authentication required (available to all users including anonymous)
    public query ({ caller }) func getCookiePreferences() : async ?CookiePreferences {
        principalMap.get(cookiePreferences, caller);
    };

    // Public function - no authentication required (available to all users including anonymous)
    public query ({ caller }) func hasCookiePreferences() : async Bool {
        switch (principalMap.get(cookiePreferences, caller)) {
            case null false;
            case (?_) true;
        };
    };

    // Stripe integration
    var stripeConfiguration : ?Stripe.StripeConfiguration = null;

    public query func isStripeConfigured() : async Bool {
        stripeConfiguration != null;
    };

    public query ({ caller }) func getStripeConfiguration() : async ?Stripe.StripeConfiguration {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can access Stripe configuration");
        };
        stripeConfiguration;
    };

    public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can perform this action");
        };
        stripeConfiguration := ?config;
    };

    func getStripeConfigurationInternal() : Stripe.StripeConfiguration {
        switch (stripeConfiguration) {
            case null Debug.trap("Stripe needs to be first configured");
            case (?value) value;
        };
    };

    // Public function - no authentication required per spec (public donation functionality)
    public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
        await Stripe.getSessionStatus(getStripeConfigurationInternal(), sessionId, transform);
    };

    // Public function - no authentication required per spec (public donation functionality)
    public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
        await Stripe.createCheckoutSession(getStripeConfigurationInternal(), caller, items, successUrl, cancelUrl, transform);
    };

    public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
        OutCall.transform(input);
    };

    // Session metadata storage
    public type SessionMetadata = {
        timestamp : Int;
        donationAmount : Nat;
        userPrincipal : ?Principal;
        requestBody : Text;
        sessionUrl : Text;
    };

    transient let textMap = OrderedMap.Make<Text>(Text.compare);
    var sessionMetadata = textMap.empty<SessionMetadata>();

    // Private function - only callable internally during checkout session creation
    func storeSessionMetadataInternal(caller : Principal, donationAmount : Nat, requestBody : Text, sessionUrl : Text) {
        let metadata : SessionMetadata = {
            timestamp = Time.now();
            donationAmount;
            userPrincipal = ?caller;
            requestBody;
            sessionUrl;
        };
        sessionMetadata := textMap.put(sessionMetadata, sessionUrl, metadata);
    };

    public query ({ caller }) func getAllSessionMetadata() : async [SessionMetadata] {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can access session metadata");
        };
        Iter.toArray(textMap.vals(sessionMetadata));
    };

    // Legal entity contact details
    public type LegalEntityDetails = {
        name : Text;
        email : Text;
        contactPerson : Text;
        location : Text;
        phoneNumber : Text;
        taxId : Text;
        coordinates : Text;
        whatsappNumber : Text;
        bankDetails : BankDetails;
        facebook : ?Text;
        twitter : ?Text;
        instagram : ?Text;
        youtube : ?Text;
        telegram : ?Text;
        tiktok : ?Text;
        linkedin : ?Text;
    };

    public type BankDetails = {
        accountHolder : Text;
        iban : Text;
        bicSwift : ?Text;
        bankName : ?Text;
        concept : Text;
    };

    var legalEntityDetails : LegalEntityDetails = {
        name = "Muslim Community Malaga";
        email = "admin@muslimcommunitymalaga.org";
        contactPerson = "Ahmed Ali";
        location = "Malaga, Spain";
        phoneNumber = "+34 123 456 789";
        taxId = "NIF 12345678A";
        coordinates = "36.7213,-4.4214";
        whatsappNumber = "+34 610 635 289";
        bankDetails = {
            accountHolder = "COMUNIDAD ISLAMICA BBERROES";
            iban = "ES0700120345030000067890";
            bicSwift = null;
            bankName = null;
            concept = "Donación para asociación Cultural Pakistaníes Málaga";
        };
        facebook = null;
        twitter = null;
        instagram = null;
        youtube = null;
        telegram = null;
        tiktok = null;
        linkedin = null;
    };

    // Public function - no authentication required per spec (public access to contact details)
    public query func getLegalEntityDetails() : async LegalEntityDetails {
        legalEntityDetails;
    };

    public shared ({ caller }) func updateLegalEntityDetails(details : LegalEntityDetails) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update legal entity details");
        };
        legalEntityDetails := details;
    };

    // User management functions
    public shared ({ caller }) func promoteUser(user : Principal) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can promote users");
        };
        AccessControl.assignRole(accessControlState, caller, user, #admin);
    };

    public shared ({ caller }) func demoteUser(user : Principal) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can demote users");
        };
        AccessControl.assignRole(accessControlState, caller, user, #user);
    };

    // User approval functions
    public query ({ caller }) func isCallerApproved() : async Bool {
        AccessControl.hasPermission(accessControlState, caller, #admin) or UserApproval.isApproved(approvalState, caller);
    };

    public shared ({ caller }) func requestApproval() : async () {
        UserApproval.requestApproval(approvalState, caller);
    };

    public shared ({ caller }) func setApproval(user : Principal, status : UserApproval.ApprovalStatus) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can perform this action");
        };
        UserApproval.setApproval(approvalState, user, status);
    };

    public query ({ caller }) func listApprovals() : async [UserApproval.UserApprovalInfo] {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can perform this action");
        };
        UserApproval.listApprovals(approvalState);
    };

    // Image management
    public type CarouselImage = {
        id : Text;
        order : Nat;
        filename : Text;
        blob : Storage.ExternalBlob;
        uploadTimestamp : Int;
    };

    var carouselImages : [CarouselImage] = [];

    public shared ({ caller }) func uploadCarouselImage(id : Text, order : Nat, filename : Text, blob : Storage.ExternalBlob) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can upload images");
        };

        let newImage : CarouselImage = {
            id;
            order;
            filename;
            blob;
            uploadTimestamp = Time.now();
        };

        carouselImages := Array.append(carouselImages, [newImage]);
    };

    public shared ({ caller }) func reorderCarouselImages(newOrder : [Text]) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can reorder images");
        };

        let imageMap = OrderedMap.Make<Text>(Text.compare);
        var imageMapInstance = imageMap.empty<CarouselImage>();

        for (image in carouselImages.vals()) {
            imageMapInstance := imageMap.put(imageMapInstance, image.id, image);
        };

        var newImages : [CarouselImage] = [];
        var order = 0;

        for (id in newOrder.vals()) {
            switch (imageMap.get(imageMapInstance, id)) {
                case null {};
                case (?image) {
                    let updatedImage = { image with order };
                    newImages := Array.append(newImages, [updatedImage]);
                    order += 1;
                };
            };
        };

        carouselImages := newImages;
    };

    public shared ({ caller }) func deleteCarouselImage(id : Text) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can delete images");
        };

        carouselImages := Array.filter(
            carouselImages,
            func(image : CarouselImage) : Bool {
                image.id != id;
            },
        );
    };

    // Public function - no authentication required per spec (public access to carousel images)
    public query func getCarouselImages() : async [CarouselImage] {
        Array.sort(
            carouselImages,
            func(a : CarouselImage, b : CarouselImage) : { #less; #equal; #greater } {
                if (a.order < b.order) { #less } else if (a.order > b.order) { #greater } else {
                    #equal;
                };
            },
        );
    };

    // FAQ management
    public type FAQ = {
        id : Nat;
        question : Text;
        answer : Text;
        order : Nat;
        questionES : Text;
        answerES : Text;
    };

    var faqs : [FAQ] = [];
    var nextFaqId : Nat = 1;

    public shared ({ caller }) func addFAQ(question : Text, answer : Text, order : Nat, questionES : Text, answerES : Text) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can add FAQs");
        };

        let newFAQ : FAQ = {
            id = nextFaqId;
            question;
            answer;
            order;
            questionES;
            answerES;
        };

        faqs := Array.append(faqs, [newFAQ]);
        nextFaqId += 1;
    };

    public shared ({ caller }) func updateFAQ(id : Nat, question : Text, answer : Text, order : Nat, questionES : Text, answerES : Text) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update FAQs");
        };

        faqs := Array.map(
            faqs,
            func(faq : FAQ) : FAQ {
                if (faq.id == id) {
                    {
                        id;
                        question;
                        answer;
                        order;
                        questionES;
                        answerES;
                    };
                } else {
                    faq;
                };
            },
        );
    };

    public shared ({ caller }) func deleteFAQ(id : Nat) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can delete FAQs");
        };

        faqs := Array.filter(
            faqs,
            func(faq : FAQ) : Bool {
                faq.id != id;
            },
        );
    };

    // Public function - no authentication required per spec (public access to FAQs)
    public query func getFAQs() : async [FAQ] {
        Array.sort(
            faqs,
            func(a : FAQ, b : FAQ) : { #less; #equal; #greater } {
                if (a.order < b.order) { #less } else if (a.order > b.order) { #greater } else {
                    #equal;
                };
            },
        );
    };

    // About Us content management
    public type AboutUsContent = {
        content : Text;
        contentES : Text;
    };

    var aboutUsContent : AboutUsContent = {
        content = "<h1>About Us</h1><p>Welcome to the Muslim Community Malaga. We are dedicated to building a new mosque and serving our community.</p>";
        contentES = "";
    };

    public shared ({ caller }) func updateAboutUsContent(content : Text, contentES : Text) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update About Us content");
        };
        aboutUsContent := {
            content;
            contentES;
        };
    };

    // Public function - no authentication required per spec (public access to About Us content)
    public query func getAboutUsContent() : async AboutUsContent {
        aboutUsContent;
    };

    // Privacy Policy content management
    public type PrivacyPolicyContent = {
        content : Text;
        contentES : Text;
    };

    var privacyPolicyContent : PrivacyPolicyContent = {
        content = "<h1>Privacy Policy</h1><p>This is the default privacy policy content for the Muslim Community Malaga website.</p>";
        contentES = "";
    };

    public shared ({ caller }) func updatePrivacyPolicyContent(content : Text, contentES : Text) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update Privacy Policy content");
        };
        privacyPolicyContent := {
            content;
            contentES;
        };
    };

    // Public function - no authentication required per spec (public access to Privacy Policy content)
    public query func getPrivacyPolicyContent() : async PrivacyPolicyContent {
        privacyPolicyContent;
    };

    // Mission content management
    public type MissionContent = {
        missionStatement : Text;
        mosqueProjectDescription : Text;
        sacredSpace : Text;
        education : Text;
        community : Text;
    };

    var missionContent : MissionContent = {
        missionStatement = "Our mission is to serve the Muslim community in Malaga by building a new mosque and providing religious, educational, and social services.";
        mosqueProjectDescription = "The new mosque project aims to create a welcoming space for prayer, community events, and cultural exchange.";
        sacredSpace = "A dedicated place for daily prayers and spiritual growth.";
        education = "Islamic education programs for all ages.";
        community = "Building bridges and fostering unity.";
    };

    public shared ({ caller }) func updateMissionContent(content : MissionContent) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update mission content");
        };
        missionContent := content;
    };

    // Public function - no authentication required per spec (public access to mission content)
    public query func getMissionContent() : async MissionContent {
        missionContent;
    };

    // About Our Mission content management
    public type AboutOurMissionContent = {
        ourMission : Text;
        mosqueProject : Text;
        ourMissionES : Text;
        mosqueProjectES : Text;
    };

    var aboutOurMissionContent : AboutOurMissionContent = {
        ourMission = "Our mission is to serve the Muslim community in Malaga by building a new mosque and providing religious, educational, and social services.";
        mosqueProject = "The new mosque project aims to create a welcoming space for prayer, community events, and cultural exchange.";
        ourMissionES = "";
        mosqueProjectES = "";
    };

    public shared ({ caller }) func updateAboutOurMissionContent(content : AboutOurMissionContent) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update About Our Mission content");
        };
        aboutOurMissionContent := content;
    };

    // Public function - no authentication required per spec (public access to About Our Mission content)
    public query func getAboutOurMissionContent() : async AboutOurMissionContent {
        aboutOurMissionContent;
    };

    // Stripe payment links management
    public type StripePaymentLinks = {
        tenEurLink : Text;
        twentyEurLink : Text;
        fiftyEurLink : Text;
        customLink : Text;
    };

    var stripePaymentLinks : StripePaymentLinks = {
        tenEurLink = "";
        twentyEurLink = "";
        fiftyEurLink = "";
        customLink = "";
    };

    public shared ({ caller }) func updateStripePaymentLinks(links : StripePaymentLinks) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update Stripe payment links");
        };
        stripePaymentLinks := links;
    };

    // Public function - no authentication required per spec (public access to payment links)
    public query func getStripePaymentLinks() : async StripePaymentLinks {
        stripePaymentLinks;
    };

    // Support Categories content management
    public type SupportCategory = {
        id : Nat;
        title : Text;
        emoji : Text;
        description : Text;
        order : Nat;
        titleES : Text;
        descriptionES : Text;
    };

    var supportCategories : [SupportCategory] = [
        {
            id = 1;
            title = "Sacred Space";
            emoji = "🕌";
            description = "A dedicated place for daily prayers and spiritual reflection, helping the community stay connected to their faith.";
            order = 0;
            titleES = "";
            descriptionES = "";
        },
        {
            id = 2;
            title = "Education & Library";
            emoji = "📚";
            description = "Islamic education programs for all ages, supported by a growing library of books and resources for deeper learning.";
            order = 1;
            titleES = "";
            descriptionES = "";
        },
        {
            id = 3;
            title = "Community & Support";
            emoji = "🤝";
            description = "A welcoming community that supports families, offers guidance, and fosters unity among Muslims and neighbors in Malaga.";
            order = 2;
            titleES = "";
            descriptionES = "";
        },
        {
            id = 4;
            title = "Nikah & Family Services";
            emoji = "💍";
            description = "Support with Nikah, marital and family advice, and help navigating key life events with Islamic guidance.";
            order = 3;
            titleES = "";
            descriptionES = "";
        },
        {
            id = 5;
            title = "Youth & Indoor Activities";
            emoji = "🎯";
            description = "Safe and halal indoor games and activities that keep children and youth engaged, active, and connected to the masjid.";
            order = 4;
            titleES = "";
            descriptionES = "";
        },
        {
            id = 6;
            title = "Janaza & Ghusl Facilities";
            emoji = "🕊️";
            description = "Facilities for washing (ghusl) of the deceased (mayyit) and organising Janaza prayers with respect and compassion.";
            order = 5;
            titleES = "";
            descriptionES = "";
        },
    ];

    public shared ({ caller }) func updateSupportCategories(categories : [SupportCategory]) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update support categories");
        };
        supportCategories := categories;
    };

    // Public function - no authentication required per spec (public access to support categories)
    public query func getSupportCategories() : async [SupportCategory] {
        Array.sort(
            supportCategories,
            func(a : SupportCategory, b : SupportCategory) : { #less; #equal; #greater } {
                if (a.order < b.order) { #less } else if (a.order > b.order) { #greater } else {
                    #equal;
                };
            },
        );
    };

    // Home page full data retrieval
    public type HomePageData = {
        carouselImages : [CarouselImage];
        aboutOurMission : AboutOurMissionContent;
        legalEntityDetails : LegalEntityDetails;
        paymentLinks : StripePaymentLinks;
        supportCategories : [SupportCategory];
    };

    public query func getHomePageData() : async HomePageData {
        {
            carouselImages = Array.sort(
                carouselImages,
                func(a : CarouselImage, b : CarouselImage) : { #less; #equal; #greater } {
                    if (a.order < b.order) { #less } else if (a.order > b.order) {
                        #greater;
                    } else { #equal };
                },
            );
            aboutOurMission = aboutOurMissionContent;
            legalEntityDetails;
            paymentLinks = stripePaymentLinks;
            supportCategories = Array.sort(
                supportCategories,
                func(a : SupportCategory, b : SupportCategory) : { #less; #equal; #greater } {
                    if (a.order < b.order) { #less } else if (a.order > b.order) {
                        #greater;
                    } else { #equal };
                },
            );
        };
    };

    // Data export functionality
    public type ExportData = {
        stripePaymentLinks : StripePaymentLinks;
        legalEntityDetails : LegalEntityDetails;
        carouselImages : [CarouselImage];
        aboutOurMissionContent : AboutOurMissionContent;
        missionContent : MissionContent;
        aboutUsContent : AboutUsContent;
        privacyPolicyContent : PrivacyPolicyContent;
        faqs : [FAQ];
        supportCategories : [SupportCategory];
        newsItems : [NewsItem];
        nextNewsId : Nat;
        nextFaqId : Nat;
    };

    public shared ({ caller }) func exportData() : async ExportData {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can export data");
        };

        {
            stripePaymentLinks;
            legalEntityDetails;
            carouselImages;
            aboutOurMissionContent;
            missionContent;
            aboutUsContent;
            privacyPolicyContent;
            faqs;
            supportCategories;
            newsItems = List.toArray(newsItems);
            nextNewsId;
            nextFaqId;
        };
    };

    // Data import functionality
    public shared ({ caller }) func importData(data : ExportData) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can import data");
        };

        stripePaymentLinks := data.stripePaymentLinks;
        legalEntityDetails := data.legalEntityDetails;
        carouselImages := data.carouselImages;
        aboutOurMissionContent := data.aboutOurMissionContent;
        missionContent := data.missionContent;
        aboutUsContent := data.aboutUsContent;
        privacyPolicyContent := data.privacyPolicyContent;
        faqs := data.faqs;
        supportCategories := data.supportCategories;
        newsItems := List.fromArray(data.newsItems);
        nextNewsId := data.nextNewsId;
        nextFaqId := data.nextFaqId;
    };

    // News & Updates Management
    public type PDFMetadata = {
        filename : Text;
        blob : Storage.ExternalBlob;
        uploadDate : Int;
    };

    public type NewsItem = {
        id : Nat;
        title : Text;
        content : Text;
        publishDate : Int;
        status : { #draft; #published };
        pdfMetadata : ?PDFMetadata;
        titleES : Text;
        contentES : Text;
    };

    public type PaginatedNewsResult = {
        newsItems : [NewsItem];
        totalPages : Nat;
        currentPage : Nat;
        pageSize : Nat;
        totalRecords : Nat;
    };

    var newsItems : List.List<NewsItem> = List.nil<NewsItem>();
    var nextNewsId : Nat = 1;

    public shared ({ caller }) func createNewsItem(title : Text, titleES : Text, content : Text, contentES : Text, status : { #draft; #published }, pdfMetadata : ?PDFMetadata) : async NewsItem {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can create news items");
        };

        let newsItem : NewsItem = {
            id = nextNewsId;
            title;
            content;
            publishDate = Time.now();
            status;
            pdfMetadata;
            titleES;
            contentES;
        };

        newsItems := List.push(newsItem, newsItems);
        nextNewsId += 1;
        newsItem;
    };

    public shared ({ caller }) func updateNewsItem(id : Nat, title : Text, titleES : Text, content : Text, contentES : Text, status : { #draft; #published }, pdfMetadata : ?PDFMetadata) : async NewsItem {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can update news items");
        };

        var updatedItem : ?NewsItem = null;
        newsItems := List.map(
            newsItems,
            func(item : NewsItem) : NewsItem {
                if (item.id == id) {
                    let newItem = {
                        id;
                        title;
                        content;
                        publishDate = Time.now();
                        status;
                        pdfMetadata;
                        titleES;
                        contentES;
                    };
                    updatedItem := ?newItem;
                    newItem;
                } else {
                    item;
                };
            },
        );

        switch (updatedItem) {
            case (?item) item;
            case (null) Debug.trap("News item not found");
        };
    };

    public shared ({ caller }) func deleteNewsItem(id : Nat) : async () {
        if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
            Debug.trap("Unauthorized: Only admins can delete news items");
        };

        newsItems := List.filter(newsItems, func(item : NewsItem) : Bool { item.id != id });
    };

    public query ({ caller }) func getNewsItemsPaginated(page : Nat, pageSize : Nat, includeDrafts : Bool) : async PaginatedNewsResult {
        // Only admins can see drafts - enforce authorization check
        let canSeeDrafts = includeDrafts and AccessControl.hasPermission(accessControlState, caller, #admin);

        let filteredNews = List.filter(
            newsItems,
            func(item : NewsItem) : Bool {
                if (canSeeDrafts) {
                    true;
                } else {
                    switch (item.status) {
                        case (#draft) false;
                        case (#published) true;
                    };
                };
            },
        );

        let sortedNews = Array.sort(
            List.toArray(filteredNews),
            func(a : NewsItem, b : NewsItem) : { #less; #equal; #greater } {
                if (a.publishDate > b.publishDate) { #less } else if (a.publishDate < b.publishDate) {
                    #greater;
                } else {
                    #equal;
                };
            },
        );

        let totalRecords = sortedNews.size();
        let totalPages = Nat.max(1, (totalRecords + pageSize - 1) / pageSize : Nat);
        let currentPage = Nat.min(page, totalPages - 1); // Clamp to valid range

        let start = Nat.min(currentPage * pageSize, totalRecords);
        let end = Nat.min(start + pageSize, totalRecords);

        let paginatedNews = if (end > start) {
            Array.tabulate(
                end - start,
                func(i : Nat) : NewsItem {
                    sortedNews[start + i];
                },
            );
        } else {
            [];
        };

        {
            newsItems = paginatedNews;
            totalPages;
            currentPage;
            pageSize;
            totalRecords;
        };
    };

    public query ({ caller }) func getNewsItemById(id : Nat) : async ?NewsItem {
        let item = List.find(newsItems, func(item : NewsItem) : Bool { item.id == id });

        // Check authorization: only admins can view draft items
        switch (item) {
            case (?newsItem) {
                switch (newsItem.status) {
                    case (#draft) {
                        if (not AccessControl.hasPermission(accessControlState, caller, #admin)) {
                            null; // Return null for non-admin trying to access draft
                        } else {
                            ?newsItem;
                        };
                    };
                    case (#published) {
                        ?newsItem; // Published items are public
                    };
                };
            };
            case (null) null;
        };
    };

    public query func getPublishedNewsCount() : async Nat {
        List.size(List.filter(newsItems, func(item : NewsItem) : Bool { switch (item.status) { case (#published) true; case (#draft) false } }));
    };

    public query func getPublishedNewsBatch(limit : Nat, offset : Nat) : async [NewsItem] {
        let publishedNews = List.filter(
            newsItems,
            func(item : NewsItem) : Bool {
                switch (item.status) {
                    case (#draft) false;
                    case (#published) true;
                };
            },
        );

        let sortedPublishedNews = Array.sort(
            List.toArray(publishedNews),
            func(a : NewsItem, b : NewsItem) : { #less; #equal; #greater } {
                if (a.publishDate > b.publishDate) { #less } else if (a.publishDate < b.publishDate) {
                    #greater;
                } else {
                    #equal;
                };
            },
        );

        let start = Nat.min(offset, sortedPublishedNews.size());
        let end = Nat.min(start + limit, sortedPublishedNews.size());

        if (end > start) {
            Array.tabulate(
                end - start,
                func(i : Nat) : NewsItem {
                    sortedPublishedNews[start + i];
                },
            );
        } else {
            [];
        };
    };
};

