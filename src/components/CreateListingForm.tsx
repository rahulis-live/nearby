import { useState } from "react";
import { Plus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

const CreateListingForm = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const facilities = [
    "wifi", "parking", "meals", "laundry", "ac", "gym", 
    "security", "power_backup", "water_24x7", "furnished"
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (selectedImages.length + files.length > 5) {
      toast({
        title: "Too many images",
        description: "You can upload maximum 5 images",
        variant: "destructive",
      });
      return;
    }
    setSelectedImages(prev => [...prev, ...files]);
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleFacilityChange = (facility: string, checked: boolean) => {
    if (checked) {
      setSelectedFacilities(prev => [...prev, facility]);
    } else {
      setSelectedFacilities(prev => prev.filter(f => f !== facility));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please log in to create a listing.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      
      // Upload images to Supabase Storage
      const imageUrls: string[] = [];
      
      for (let i = 0; i < selectedImages.length; i++) {
        const file = selectedImages[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${i}.${fileExt}`;
        
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('property-images')
          .upload(fileName, file);

        if (uploadError) {
          throw uploadError;
        }

        // Get the public URL
        const { data: { publicUrl } } = supabase.storage
          .from('property-images')
          .getPublicUrl(fileName);
          
        imageUrls.push(publicUrl);
      }
      
      const listingData = {
        user_id: user.id,
        title: formData.get('title') as string,
        location: formData.get('location') as string,
        type: formData.get('type') as string,
        rent: parseInt(formData.get('rent') as string),
        gender: formData.get('gender') as string,
        contact_number: formData.get('contact') as string,
        facilities: selectedFacilities,
        images: imageUrls.length > 0 ? imageUrls : ["/placeholder.svg"],
        description: formData.get('description') as string || null,
      };

      const { error } = await supabase
        .from('listings')
        .insert([listingData]);

      if (error) {
        throw error;
      }

      toast({
        title: "Listing created!",
        description: "Your property has been listed successfully.",
      });

      // Navigate back to home page
      navigate('/');
    } catch (error) {
      console.error('Error creating listing:', error);
      toast({
        title: "Error creating listing",
        description: "There was a problem creating your listing. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Property Name *</Label>
              <Input 
                id="title" 
                name="title"
                placeholder="e.g., ABC Hostel, XYZ PG" 
                required 
              />
            </div>
            
            <div>
              <Label htmlFor="location">Location *</Label>
              <Input 
                id="location" 
                name="location"
                placeholder="e.g., Near ABC College, XYZ Area" 
                required 
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label>Property Type *</Label>
                <Select required name="type">
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hostel">Hostel</SelectItem>
                    <SelectItem value="flat">Flat</SelectItem>
                    <SelectItem value="house">House</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>Gender *</Label>
                <Select required name="gender">
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="men">Men</SelectItem>
                    <SelectItem value="women">Women</SelectItem>
                    <SelectItem value="unisex">Unisex</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="rent">Monthly Rent (₹) *</Label>
                <Input 
                  id="rent" 
                  name="rent"
                  type="number" 
                  placeholder="5000" 
                  required 
                />
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <Label htmlFor="contact">Contact Number *</Label>
            <Input 
              id="contact" 
              name="contact"
              type="tel" 
              placeholder="9876543210" 
              required 
            />
          </div>

          {/* Facilities */}
          <div>
            <Label>Facilities Available</Label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
              {facilities.map((facility) => (
                <div key={facility} className="flex items-center space-x-2">
                  <Checkbox 
                    id={facility}
                    checked={selectedFacilities.includes(facility)}
                    onCheckedChange={(checked) => 
                      handleFacilityChange(facility, checked as boolean)
                    }
                  />
                  <Label 
                    htmlFor={facility} 
                    className="text-sm capitalize cursor-pointer"
                  >
                    {facility.replace('_', ' ')}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Images */}
          <div>
            <Label>Property Photos (Max 5)</Label>
            <div className="mt-2">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
              />
              <Label htmlFor="image-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Click to upload images
                  </p>
                </div>
              </Label>
              
              {selectedImages.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                  {selectedImages.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Additional Comments</Label>
            <Textarea 
              id="description" 
              name="description"
              placeholder="Any additional information you'd like to share..."
              rows={3}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <Plus className="h-4 w-4 mr-2" />
            {isSubmitting ? "Creating Listing..." : "Create Listing"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateListingForm;