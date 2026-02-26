import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import {
  FAQ,
  UserProfile,
  LegalEntityDetails,
  CarouselImage,
  AboutOurMissionContent,
  StripePaymentLinks,
  SupportCategory,
  AboutUsContent,
  PrivacyPolicyContent,
  ExportData,
  HomePageData,
  NewsItem,
  PDFMetadata,
  Variant_published_draft,
  PaginatedNewsResult,
  UserRole,
  UserApprovalInfo,
} from '../backend';
import { toast } from 'sonner';
import { Principal } from '@icp-sdk/core/principal';

// User Profile Hooks
export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile saved successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save profile: ${error.message}`);
    },
  });
}

export function useGetCallerUserRole() {
  const { actor, isFetching } = useActor();

  return useQuery<UserRole>({
    queryKey: ['callerUserRole'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}

// Legal Entity Details Hooks
export function useGetLegalEntityDetails() {
  const { actor, isFetching } = useActor();

  return useQuery<LegalEntityDetails>({
    queryKey: ['legal-entity-details'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getLegalEntityDetails();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateLegalEntityDetails() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (details: LegalEntityDetails) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateLegalEntityDetails(details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-entity-details'] });
      toast.success('Organization details updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update details: ${error.message}`);
    },
  });
}

// Carousel Image Hooks
export function useGetCarouselImages() {
  const { actor, isFetching } = useActor();

  return useQuery<CarouselImage[]>({
    queryKey: ['carousel-images'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCarouselImages();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUploadCarouselImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: string;
      order: bigint;
      filename: string;
      blob: any;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.uploadCarouselImage(
        params.id,
        params.order,
        params.filename,
        params.blob
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carousel-images'] });
      toast.success('Image uploaded successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to upload image: ${error.message}`);
    },
  });
}

export function useReorderCarouselImages() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOrder: string[]) => {
      if (!actor) throw new Error('Actor not available');
      await actor.reorderCarouselImages(newOrder);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carousel-images'] });
      toast.success('Images reordered successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to reorder images: ${error.message}`);
    },
  });
}

export function useDeleteCarouselImage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteCarouselImage(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['carousel-images'] });
      toast.success('Image deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete image: ${error.message}`);
    },
  });
}

// FAQ Hooks with numeric bigint IDs
export function useGetFAQs() {
  const { actor, isFetching } = useActor();

  return useQuery<FAQ[]>({
    queryKey: ['faqs'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getFAQs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddFAQ() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      question: string;
      answer: string;
      order: bigint;
      questionES: string;
      answerES: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.addFAQ(
        params.question,
        params.answer,
        params.order,
        params.questionES,
        params.answerES
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'], exact: false });
      toast.success('FAQ added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add FAQ: ${error.message}`);
    },
  });
}

export function useUpdateFAQ() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      question: string;
      answer: string;
      order: bigint;
      questionES: string;
      answerES: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateFAQ(
        params.id,
        params.question,
        params.answer,
        params.order,
        params.questionES,
        params.answerES
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'], exact: false });
      toast.success('FAQ updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update FAQ: ${error.message}`);
    },
  });
}

export function useDeleteFAQ() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteFAQ(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs'], exact: false });
      toast.success('FAQ deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete FAQ: ${error.message}`);
    },
  });
}

// About Our Mission Hooks
export function useGetAboutOurMissionContent() {
  const { actor, isFetching } = useActor();

  return useQuery<AboutOurMissionContent>({
    queryKey: ['about-our-mission'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAboutOurMissionContent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateAboutOurMissionContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (content: AboutOurMissionContent) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateAboutOurMissionContent(content);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['about-our-mission'] });
      toast.success('Content updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update content: ${error.message}`);
    },
  });
}

// Stripe Payment Links Hooks
export function useGetStripePaymentLinks() {
  const { actor, isFetching } = useActor();

  return useQuery<StripePaymentLinks>({
    queryKey: ['payment-links'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getStripePaymentLinks();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateStripePaymentLinks() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (links: StripePaymentLinks) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateStripePaymentLinks(links);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payment-links'] });
      toast.success('Payment links updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update payment links: ${error.message}`);
    },
  });
}

// Support Categories Hooks
export function useGetSupportCategories() {
  const { actor, isFetching } = useActor();

  return useQuery<SupportCategory[]>({
    queryKey: ['support-categories'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getSupportCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateSupportCategories() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categories: SupportCategory[]) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateSupportCategories(categories);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['support-categories'] });
      toast.success('Support categories updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update categories: ${error.message}`);
    },
  });
}

// About Us Content Hooks
export function useGetAboutUsContent() {
  const { actor, isFetching } = useActor();

  return useQuery<AboutUsContent>({
    queryKey: ['about-us'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getAboutUsContent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateAboutUsContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { content: string; contentES: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updateAboutUsContent(params.content, params.contentES);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['about-us'] });
      toast.success('About Us content updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update content: ${error.message}`);
    },
  });
}

// Privacy Policy Content Hooks
export function useGetPrivacyPolicyContent() {
  const { actor, isFetching } = useActor();

  return useQuery<PrivacyPolicyContent>({
    queryKey: ['privacy-policy'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getPrivacyPolicyContent();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdatePrivacyPolicyContent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { content: string; contentES: string }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.updatePrivacyPolicyContent(params.content, params.contentES);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['privacy-policy'] });
      toast.success('Privacy Policy updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update content: ${error.message}`);
    },
  });
}

// Data Export/Import Hooks
export function useExportData() {
  const { actor } = useActor();

  return useQuery<ExportData>({
    queryKey: ['export-data'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.exportData();
    },
    enabled: false,
  });
}

export function useImportData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: ExportData) => {
      if (!actor) throw new Error('Actor not available');
      await actor.importData(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success('Data imported successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to import data: ${error.message}`);
    },
  });
}

// Home Page Data Hook
export function useGetHomePageData() {
  const { actor, isFetching } = useActor();

  return useQuery<HomePageData>({
    queryKey: ['home-page-data'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getHomePageData();
    },
    enabled: !!actor && !isFetching,
  });
}

// User Management Hooks
export function useGetAllUsers() {
  const { actor, isFetching } = useActor();

  return useQuery<UserApprovalInfo[]>({
    queryKey: ['users'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.listApprovals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddUserManually() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { user: Principal }) => {
      if (!actor) throw new Error('Actor not available');
      await actor.promoteUser(params.user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User added successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to add user: ${error.message}`);
    },
  });
}

export function usePromoteUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.promoteUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User promoted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to promote user: ${error.message}`);
    },
  });
}

export function usePromoteUserToAdmin() {
  return usePromoteUser();
}

export function useDemoteUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: Principal) => {
      if (!actor) throw new Error('Actor not available');
      await actor.demoteUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User demoted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to demote user: ${error.message}`);
    },
  });
}

export function useDemoteUserFromAdmin() {
  return useDemoteUser();
}

// News & Updates Hooks with Pagination
export function useGetAllNews(page: number, pageSize: number) {
  const { actor, isFetching } = useActor();

  return useQuery<PaginatedNewsResult>({
    queryKey: ['news', page, pageSize],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getNewsItemsPaginated(BigInt(page), BigInt(pageSize), true);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetPublishedNews() {
  const { actor, isFetching } = useActor();

  return useQuery<{ items: NewsItem[]; total: bigint }>({
    queryKey: ['published-news'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      const [items, total] = await Promise.all([
        actor.getPublishedNewsBatch(BigInt(100), BigInt(0)),
        actor.getPublishedNewsCount(),
      ]);
      return { items, total };
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      title: string;
      titleES: string;
      content: string;
      contentES: string;
      status: Variant_published_draft;
      pdfMetadata: PDFMetadata | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createNewsItem(
        params.title,
        params.titleES,
        params.content,
        params.contentES,
        params.status,
        params.pdfMetadata
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'], exact: false });
      toast.success('News item created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create news item: ${error.message}`);
    },
  });
}

export function useUpdateNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      id: bigint;
      title: string;
      titleES: string;
      content: string;
      contentES: string;
      status: Variant_published_draft;
      pdfMetadata: PDFMetadata | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateNewsItem(
        params.id,
        params.title,
        params.titleES,
        params.content,
        params.contentES,
        params.status,
        params.pdfMetadata
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'], exact: false });
      toast.success('News item updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update news item: ${error.message}`);
    },
  });
}

export function useDeleteNewsItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error('Actor not available');
      await actor.deleteNewsItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['news'], exact: false });
      toast.success('News item deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete news item: ${error.message}`);
    },
  });
}
