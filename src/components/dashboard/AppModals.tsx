import React from 'react';
import GenreCloudModal from '../GenreCloudModal';
import ProfileSettings from '../ProfileSettings';
import SubmitBookModal from '../books/SubmitBookModal';
import type { UserProfile, Book } from '../../types';

interface AppModalsProps {
    activeModal: 'profile' | 'submit' | 'genreCloud' | 'advent' | null;
    userProfile: UserProfile | null;
    onClose: () => void;
    onSelectGenre: (genre: string) => void;
    onProfileUpdated: (profile: UserProfile) => void;
    onBookSubmitted: (book: Book) => void;
}

export const AppModals: React.FC<AppModalsProps> = ({
    activeModal,
    userProfile,
    onClose,
    onSelectGenre,
    onProfileUpdated,
    onBookSubmitted
}) => {
    if (!activeModal) return null;

    return (
        <>
            {activeModal === 'genreCloud' && (
                <GenreCloudModal
                    onClose={onClose}
                    onSelectGenre={onSelectGenre}
                />
            )}
            {activeModal === 'profile' && userProfile && (
                <ProfileSettings
                    profile={userProfile}
                    onClose={onClose}
                    onProfileUpdated={onProfileUpdated}
                />
            )}
            {activeModal === 'submit' && userProfile && (
                <SubmitBookModal
                    userProfile={userProfile}
                    onClose={onClose}
                    onBookSubmitted={onBookSubmitted}
                />
            )}
        </>
    );
};

export default AppModals;