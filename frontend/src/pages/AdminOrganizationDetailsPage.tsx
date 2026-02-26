import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useGetLegalEntityDetails, useUpdateLegalEntityDetails } from '../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Separator } from '../components/ui/separator';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminOrganizationDetailsPage() {
  const queryClient = useQueryClient();
  const { data: legalEntityDetails, isLoading } = useGetLegalEntityDetails();
  const updateLegalEntityDetails = useUpdateLegalEntityDetails();

  const [entityName, setEntityName] = useState('');
  const [entityEmail, setEntityEmail] = useState('');
  const [entityContactPerson, setEntityContactPerson] = useState('');
  const [entityLocation, setEntityLocation] = useState('');
  const [entityWhatsappNumber, setEntityWhatsappNumber] = useState('');
  const [entityPhoneNumber, setEntityPhoneNumber] = useState('');
  const [entityTaxId, setEntityTaxId] = useState('');
  const [entityCoordinates, setEntityCoordinates] = useState('');
  
  const [bankAccountHolder, setBankAccountHolder] = useState('');
  const [bankIban, setBankIban] = useState('');
  const [bankBicSwift, setBankBicSwift] = useState('');
  const [bankName, setBankName] = useState('');
  const [bankConcept, setBankConcept] = useState('');
  
  const [socialFacebook, setSocialFacebook] = useState('');
  const [socialTwitter, setSocialTwitter] = useState('');
  const [socialInstagram, setSocialInstagram] = useState('');
  const [socialYoutube, setSocialYoutube] = useState('');
  const [socialTelegram, setSocialTelegram] = useState('');
  const [socialTiktok, setSocialTiktok] = useState('');
  const [socialLinkedin, setSocialLinkedin] = useState('');
  
  const [isFormInitialized, setIsFormInitialized] = useState(false);

  useEffect(() => {
    return () => {
      queryClient.removeQueries({ queryKey: ['legal-entity-details'], exact: false });
    };
  }, [queryClient]);

  useEffect(() => {
    if (legalEntityDetails && !isFormInitialized) {
      setEntityName(legalEntityDetails.name);
      setEntityEmail(legalEntityDetails.email);
      setEntityContactPerson(legalEntityDetails.contactPerson);
      setEntityLocation(legalEntityDetails.location);
      setEntityWhatsappNumber(legalEntityDetails.whatsappNumber);
      setEntityPhoneNumber(legalEntityDetails.phoneNumber);
      setEntityTaxId(legalEntityDetails.taxId);
      setEntityCoordinates(legalEntityDetails.coordinates);
      
      setBankAccountHolder(legalEntityDetails.bankDetails.accountHolder);
      setBankIban(legalEntityDetails.bankDetails.iban);
      setBankBicSwift(legalEntityDetails.bankDetails.bicSwift || '');
      setBankName(legalEntityDetails.bankDetails.bankName || '');
      setBankConcept(legalEntityDetails.bankDetails.concept);
      
      setSocialFacebook(legalEntityDetails.facebook || '');
      setSocialTwitter(legalEntityDetails.twitter || '');
      setSocialInstagram(legalEntityDetails.instagram || '');
      setSocialYoutube(legalEntityDetails.youtube || '');
      setSocialTelegram(legalEntityDetails.telegram || '');
      setSocialTiktok(legalEntityDetails.tiktok || '');
      setSocialLinkedin(legalEntityDetails.linkedin || '');
      
      setIsFormInitialized(true);
    }
  }, [legalEntityDetails, isFormInitialized]);

  const handleSave = async () => {
    if (!entityName.trim() || !entityEmail.trim() || !entityContactPerson.trim() || 
        !entityLocation.trim() || !entityPhoneNumber.trim() || !entityTaxId.trim() || !entityCoordinates.trim()) {
      toast.error('Please fill in all required legal entity details');
      return;
    }

    if (!bankAccountHolder.trim() || !bankIban.trim() || !bankConcept.trim()) {
      toast.error('Please fill in required bank details (Account Holder, IBAN, and Concept)');
      return;
    }

    try {
      await updateLegalEntityDetails.mutateAsync({
        name: entityName.trim(),
        email: entityEmail.trim(),
        contactPerson: entityContactPerson.trim(),
        location: entityLocation.trim(),
        whatsappNumber: entityWhatsappNumber.trim(),
        phoneNumber: entityPhoneNumber.trim(),
        taxId: entityTaxId.trim(),
        coordinates: entityCoordinates.trim(),
        bankDetails: {
          accountHolder: bankAccountHolder.trim(),
          iban: bankIban.trim(),
          bicSwift: bankBicSwift.trim() || undefined,
          bankName: bankName.trim() || undefined,
          concept: bankConcept.trim(),
        },
        facebook: socialFacebook.trim() || undefined,
        twitter: socialTwitter.trim() || undefined,
        instagram: socialInstagram.trim() || undefined,
        youtube: socialYoutube.trim() || undefined,
        telegram: socialTelegram.trim() || undefined,
        tiktok: socialTiktok.trim() || undefined,
        linkedin: socialLinkedin.trim() || undefined,
      });
      toast.success('Organization details saved successfully');
    } catch (error) {
      toast.error('Failed to save organization details');
      console.error('Organization details save error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Link to="/admin">
        <Button variant="ghost" size="sm" className="mb-4">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Organization Details</CardTitle>
          <CardDescription>
            Manage legal entity, bank details, and social media links
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Legal Entity Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Legal Entity Information</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="entityName">Organization Name *</Label>
                <Input
                  id="entityName"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder="Muslim Community Malaga"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityEmail">Email *</Label>
                <Input
                  id="entityEmail"
                  type="email"
                  value={entityEmail}
                  onChange={(e) => setEntityEmail(e.target.value)}
                  placeholder="admin@example.org"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityContactPerson">Contact Person *</Label>
                <Input
                  id="entityContactPerson"
                  value={entityContactPerson}
                  onChange={(e) => setEntityContactPerson(e.target.value)}
                  placeholder="Ahmed Ali"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityLocation">Location *</Label>
                <Input
                  id="entityLocation"
                  value={entityLocation}
                  onChange={(e) => setEntityLocation(e.target.value)}
                  placeholder="Malaga, Spain"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityPhoneNumber">Phone Number *</Label>
                <Input
                  id="entityPhoneNumber"
                  value={entityPhoneNumber}
                  onChange={(e) => setEntityPhoneNumber(e.target.value)}
                  placeholder="+34 123 456 789"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityWhatsappNumber">WhatsApp Number</Label>
                <Input
                  id="entityWhatsappNumber"
                  value={entityWhatsappNumber}
                  onChange={(e) => setEntityWhatsappNumber(e.target.value)}
                  placeholder="+34 610 635 289"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityTaxId">Tax ID *</Label>
                <Input
                  id="entityTaxId"
                  value={entityTaxId}
                  onChange={(e) => setEntityTaxId(e.target.value)}
                  placeholder="NIF 12345678A"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="entityCoordinates">Coordinates *</Label>
                <Input
                  id="entityCoordinates"
                  value={entityCoordinates}
                  onChange={(e) => setEntityCoordinates(e.target.value)}
                  placeholder="36.7213,-4.4214"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Bank Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Bank Details</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="bankAccountHolder">Account Holder *</Label>
                <Input
                  id="bankAccountHolder"
                  value={bankAccountHolder}
                  onChange={(e) => setBankAccountHolder(e.target.value)}
                  placeholder="COMUNIDAD ISLAMICA BBERROES"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankIban">IBAN *</Label>
                <Input
                  id="bankIban"
                  value={bankIban}
                  onChange={(e) => setBankIban(e.target.value)}
                  placeholder="ES0700120345030000067890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankBicSwift">BIC/SWIFT</Label>
                <Input
                  id="bankBicSwift"
                  value={bankBicSwift}
                  onChange={(e) => setBankBicSwift(e.target.value)}
                  placeholder="BSCHESMMXXX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bankName">Bank Name</Label>
                <Input
                  id="bankName"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Banco Santander"
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="bankConcept">Concept *</Label>
                <Input
                  id="bankConcept"
                  value={bankConcept}
                  onChange={(e) => setBankConcept(e.target.value)}
                  placeholder="Donación para asociación Cultural Pakistaníes Málaga"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Social Media Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Social Media Links</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="socialFacebook">Facebook</Label>
                <Input
                  id="socialFacebook"
                  type="url"
                  value={socialFacebook}
                  onChange={(e) => setSocialFacebook(e.target.value)}
                  placeholder="https://facebook.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialTwitter">Twitter/X</Label>
                <Input
                  id="socialTwitter"
                  type="url"
                  value={socialTwitter}
                  onChange={(e) => setSocialTwitter(e.target.value)}
                  placeholder="https://twitter.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialInstagram">Instagram</Label>
                <Input
                  id="socialInstagram"
                  type="url"
                  value={socialInstagram}
                  onChange={(e) => setSocialInstagram(e.target.value)}
                  placeholder="https://instagram.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialYoutube">YouTube</Label>
                <Input
                  id="socialYoutube"
                  type="url"
                  value={socialYoutube}
                  onChange={(e) => setSocialYoutube(e.target.value)}
                  placeholder="https://youtube.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialTelegram">Telegram</Label>
                <Input
                  id="socialTelegram"
                  type="url"
                  value={socialTelegram}
                  onChange={(e) => setSocialTelegram(e.target.value)}
                  placeholder="https://t.me/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialTiktok">TikTok</Label>
                <Input
                  id="socialTiktok"
                  type="url"
                  value={socialTiktok}
                  onChange={(e) => setSocialTiktok(e.target.value)}
                  placeholder="https://tiktok.com/..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="socialLinkedin">LinkedIn</Label>
                <Input
                  id="socialLinkedin"
                  type="url"
                  value={socialLinkedin}
                  onChange={(e) => setSocialLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/..."
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={updateLegalEntityDetails.isPending}
            className="w-full"
          >
            {updateLegalEntityDetails.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Organization Details'
            )}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}
