import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Camera, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import usePaletteFromImage from "@/hooks/usePaletteFromImage";
const Profile = () => {
  const { toast } = useToast();
  const [profileImage, setProfileImage] = useState<string>("");
  const [listings, setListings] = useState<any[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { user, isLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const themeVars = usePaletteFromImage("/lovable-uploads/50901919-7485-4281-9672-79477fd328f1.png");

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    }
  }, [user, isLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchUserListings();
      fetchUserProfile();
    }
  }, [user]);

  const fetchUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('avatar_url')
        .eq('user_id', user?.id)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      if (data?.avatar_url) {
        setProfileImage(data.avatar_url);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchUserListings = async () => {
    try {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setListings(data || []);
    } catch (error) {
      console.error('Error fetching listings:', error);
      toast({
        title: "Error",
        description: "Failed to load your listings.",
        variant: "destructive",
      });
    } finally {
      setLoadingListings(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    console.log('Starting image upload...', { file: file.name, size: file.size, type: file.type });

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please choose an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please choose an image file.",
        variant: "destructive",
      });
      return;
    }

    setUploadingImage(true);

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;
      console.log('Upload filename:', fileName);

      // Delete existing avatar if it exists
      const { error: deleteError } = await supabase.storage
        .from('avatars')
        .remove([fileName]);

      if (deleteError) {
        console.log('Delete error (this is normal for first upload):', deleteError);
      }

      // Upload new image
      console.log('Uploading to storage...');
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }

      console.log('Upload successful:', uploadData);

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const avatarUrl = urlData.publicUrl;
      console.log('Avatar URL:', avatarUrl);

      // Update profile with new avatar URL
      console.log('Updating profile...');
      const { error: updateError } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          avatar_url: avatarUrl,
          name: user.user_metadata?.name || user.email?.split('@')[0] || 'User'
        }, {
          onConflict: 'user_id'
        });

      if (updateError) {
        console.error('Profile update error:', updateError);
        throw updateError;
      }

      console.log('Profile updated successfully');

      // Update local state
      setProfileImage(avatarUrl);

      toast({
        title: "Profile photo updated",
        description: "Your profile photo has been updated successfully.",
      });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast({
        title: "Upload failed",
        description: `Failed to upload your profile photo. ${error.message || 'Please try again.'}`,
        variant: "destructive",
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteListing = async (listingId: string, title: string) => {
    try {
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', listingId);

      if (error) throw error;

      // Remove from local state
      setListings(listings.filter(listing => listing.id !== listingId));
      
      toast({
        title: "Listing deleted",
        description: `"${title}" has been removed from your listings.`,
      });
    } catch (error) {
      console.error('Error deleting listing:', error);
      toast({
        title: "Error",
        description: "Failed to delete the listing. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20" style={themeVars}>
      <Header />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-8">
          {/* Profile Section */}
          <Card className="overflow-hidden border-0 shadow-lg bg-card/80 backdrop-blur-sm">
            <div className="bg-gradient-to-r from-primary/10 to-primary/5 px-8 py-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <div className="relative group">
                  <Avatar className="h-24 w-24 border-4 border-white shadow-xl">
                    <AvatarImage src={profileImage} className="object-cover" />
                    <AvatarFallback className="text-xl font-semibold bg-primary/10 text-primary">
                      {(user.user_metadata?.name?.charAt(0) || user.email?.split('@')[0]?.charAt(0) || 'U').toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <Label 
                    htmlFor="avatar-upload" 
                    className="absolute -bottom-1 -right-1 h-9 w-9 rounded-full cursor-pointer shadow-lg border-2 border-white bg-secondary hover:bg-secondary/80 flex items-center justify-center group-hover:scale-110 transition-transform disabled:opacity-50"
                  >
                    <Camera className={`h-4 w-4 ${uploadingImage ? 'animate-pulse' : ''}`} />
                    <Input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleImageUpload}
                    />
                  </Label>
                </div>
                
                <div className="flex-1 space-y-3">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">
                      {user.user_metadata?.name || user.email?.split('@')[0] || 'User'}
                    </h1>
                    <p className="text-muted-foreground text-sm">{user.email}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Member since {new Date(user.created_at).toLocaleDateString()}
                  </div>
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={signOut}
                  className="shrink-0 gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </Card>

          {/* My Listings Section */}
          <Card className="border-0 shadow-lg bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl">My Listings</CardTitle>
                <div className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                  {listings.length} {listings.length === 1 ? 'Property' : 'Properties'}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingListings ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">Loading your listings...</p>
                </div>
              ) : listings.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Camera className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground text-lg">No listings yet</p>
                  <p className="text-muted-foreground text-sm mt-1">Start by creating your first property listing</p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {listings.map((listing) => (
                    <Card 
                      key={listing.id} 
                      className="group hover:shadow-md transition-all duration-200 border bg-white/50 hover:bg-white/80 cursor-pointer"
                      onClick={() => navigate(`/listing/${listing.id}`)}
                    >
                      <CardContent className="p-4">
                        <div className="relative">
                          <div className="flex items-start gap-4">
                            <div className="relative flex-shrink-0">
                              <img
                                src={listing.images && listing.images.length > 0 && listing.images[0].includes('supabase.co') 
                                  ? listing.images[0] 
                                  : "https://images.unsplash.com/photo-1459767129954-1b1c1f9b9ace?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                                alt={listing.title}
                                className="w-20 h-20 object-cover rounded-xl shadow-sm"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 rounded-xl transition-colors" />
                            </div>
                            
                            <div className="flex-1 min-w-0 space-y-2 pr-12">
                              <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                                {listing.title}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span>{listing.location}</span>
                                <span>•</span>
                                <span className="capitalize">{listing.type}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <p className="text-lg font-bold text-primary">
                                  ₹{listing.rent.toLocaleString()}<span className="text-sm font-normal text-muted-foreground">/month</span>
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteListing(listing.id, listing.title);
                            }}
                            className="absolute bottom-2 right-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Profile;