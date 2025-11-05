import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError, ApiSuccess } from "@/zustand/types/apiT";
import {
    requestEmailVerificationMyProfileService,
    showMyProfileService,
    updateMyProfileService,
    verifyEmailMyProfileService,
    getMyProfilePermissionsService
} from "../services/profileService";
import { ProfileReq, ProfileRes, ProfilePermissionRes } from "../types/profileT";
import { useProfileStore } from "../stores/profileStore";

export const useShowMyProfile = () => {
    return useQuery<ApiSuccess<ProfileRes>, ApiError>({
        queryKey: ['my-profile'],
        queryFn: showMyProfileService,
    });
}

export const useUpdateMyProfile = () => {
    return useMutation<ApiSuccess<ProfileRes>, ApiError, ProfileReq>({
        mutationFn: updateMyProfileService,
    });
};

export const useRequestEmailVerificationMyProfile = () => {
    return useMutation<ApiSuccess<ProfileRes>, ApiError>({
        mutationFn: requestEmailVerificationMyProfileService,
    });
};

export const useVerifyEmailMyProfile = () => {
    const { updateProfile } = useProfileStore();
    return useMutation<ApiSuccess<ProfileRes>, ApiError, string>({
        mutationFn: verifyEmailMyProfileService,
        onSuccess: () => {
            updateProfile({ has_verified_email: true });
        }
    });
};

export const useGetMyProfilePermissions = () => {
    return useQuery<ApiSuccess<ProfilePermissionRes>, ApiError>({
        queryKey: ['my-profile-permissions'],
        queryFn: getMyProfilePermissionsService,
    });
}