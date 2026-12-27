import { useSession } from "@core/providers/session-provider";
import { ROUTES } from "@core/routing/routes";
import { useSavedListings } from "@features/favourites/hooks/use-saved-listings";
import { ConfirmSheet } from "@features/profile/components/confirm-sheet";
import { EditNameSheet } from "@features/profile/components/edit-name-sheet";
import { EditPhotoSheet } from "@features/profile/components/edit-photo-sheet";
import { ProfileFooter } from "@features/profile/components/profile-footer";
import { ProfileHeader } from "@features/profile/components/profile-header";
import { ProfilePhotoViewer } from "@features/profile/components/profile-photo-viewer";
import { SavedGridSkeleton } from "@features/profile/components/saved-grid-skeleton";
import { StyleAnswersSheet } from "@features/profile/components/style-answers-sheet";
import { useDeleteAccount } from "@features/profile/hooks/use-delete-account";
import { useSignOut } from "@features/profile/hooks/use-sign-out";
import { useCatalogueGrid } from "@shared/hooks/use-catalogue-grid";
import { EmptyState } from "@wearly/ui-native/display";
import { ProductGrid } from "@wearly/ui-native/product-grid";
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

/**
 * Profile.
 *
 * Personal and warm rather than administrative. Identity and progress lead,
 * saved pieces are a first-class part of the screen, and the account and
 * information groups sit below the grid.
 *
 * The list stays the existing `ProductGrid` (FlashList) so the whole screen is
 * one vertical scrolling surface — the header and footer are the grid's own
 * header and footer, never a `ScrollView` wrapped around a list.
 *
 * Editing the name or photo opens a sheet that owns its own draft and saving;
 * this screen only decides which sheet is open. Sign-out confirms first and
 * goes through Better Auth, so the server session is revoked rather than only
 * the local copy being cleared.
 */

export default function ProfileScreen() {
  const router = useRouter();
  const { state } = useSession();
  const { isSigningOut, signOut } = useSignOut();
  const { deleteAccount, isDeleting } = useDeleteAccount();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editNameOpen, setEditNameOpen] = useState(false);
  const [editPhotoOpen, setEditPhotoOpen] = useState(false);
  const [photoPreviewOpen, setPhotoPreviewOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const hasPhoto = typeof state.image === "string" && state.image.length > 0;

  const saved = useSavedListings();
  const { favourites, items, onFavourite } = useCatalogueGrid(saved.items);

  return (
    <View className="flex-1 bg-background">
      <ProductGrid
        className="flex-1 px-3"
        emptyState={
          saved.isPending ? (
            <SavedGridSkeleton />
          ) : (
            <EmptyState
              body="Tap the heart on any piece and it will wait for you here."
              icon="heart"
              title="Nothing saved yet"
            />
          )
        }
        favourites={favourites}
        footer={
          <ProfileFooter
            hasPhoto={hasPhoto}
            isAuthenticated={state.isAuthenticated}
            onDeleteAccount={() => setDeleteOpen(true)}
            onEditName={() => setEditNameOpen(true)}
            onEditPhoto={() => setEditPhotoOpen(true)}
            onOpenNotifications={() => router.push(ROUTES.notificationSettings)}
            onSignOut={() => setSignOutOpen(true)}
          />
        }
        header={
          <ProfileHeader
            onAnswerStyle={() => setStyleOpen(true)}
            onOpenActivity={() => router.push(ROUTES.activity)}
            onOpenRentals={() => router.push(ROUTES.rentals)}
            onPreviewPhoto={() => setPhotoPreviewOpen(true)}
            onSignIn={() => router.push(ROUTES.signIn)}
          />
        }
        items={items}
        onFavourite={onFavourite}
        onOpen={(id) => router.push(ROUTES.product(id))}
      />

      <EditNameSheet
        currentName={state.name ?? ""}
        onClose={() => setEditNameOpen(false)}
        open={editNameOpen}
      />

      <EditPhotoSheet
        image={state.image}
        name={state.name}
        onClose={() => setEditPhotoOpen(false)}
        open={editPhotoOpen}
      />

      <StyleAnswersSheet onClose={() => setStyleOpen(false)} open={styleOpen} />

      <ProfilePhotoViewer
        image={state.image}
        onClose={() => setPhotoPreviewOpen(false)}
        visible={photoPreviewOpen}
      />

      <ConfirmSheet
        body="You can sign back in at any time. Saved pieces stay on this device."
        confirmLabel="Sign out"
        onClose={() => setSignOutOpen(false)}
        onConfirm={async () => {
          const done = await signOut();
          if (done) {
            setSignOutOpen(false);
          }
        }}
        open={signOutOpen}
        pending={isSigningOut}
        title="Sign out?"
      />

      <ConfirmSheet
        body="This erases your profile, photos, listings, saved pieces and notifications. Finished rentals stay in the other person's history without your name. It cannot be undone."
        confirmLabel="Delete my account"
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          const done = await deleteAccount();
          if (done) {
            setDeleteOpen(false);
          }
        }}
        open={deleteOpen}
        pending={isDeleting}
        title="Delete your account?"
      />
    </View>
  );
}
