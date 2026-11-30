import React, { useState } from 'react';
import {
  Phone, Mail, MapPin, HelpCircle, MessageSquare,
  Send, ChevronDown, CheckCircle2, Building2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/misc';

interface ContactHelpPageProps {
  language: 'en' | 'ta';
  onNavigateToGrievance: () => void;
}

export const ContactHelpPage: React.FC<ContactHelpPageProps> = ({ language, onNavigateToGrievance }) => {
  const isTamil = language === 'ta';
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackData, setFeedbackData] = useState({ name: '', phone: '', department: 'Revenue', message: '' });

  const faqs = [
    {
      q: 'How do I download my approved Community or Income Certificate?',
      qTa: 'எனது சாதி அல்லது வருமானச் சான்றிதழை எவ்வாறு பதிவிறக்குவது?',
      a: 'Once your application is digitally signed by the Tahsildar, an SMS with the download link is sent to your registered mobile. You can also log into the Citizen Portal or access it directly through DigiLocker.',
      aTa: 'வட்டாட்சியர் ஒப்புதல் அளித்தவுடன், பதிவிறக்க இணைப்புடன் உங்கள் பதிவு செய்யப்பட்ட எண்ணிற்கு குறுஞ்செய்தி அனுப்பப்படும். நீங்கள் குடிமக்கள் தளம் அல்லது டிஜிலாக்கர் மூலமாகவும் பதிவிறக்கலாம்.'
    },
    {
      q: 'What is the statutory SLA timeline for Revenue certificates?',
      qTa: 'வருவாய்த்துறை சான்றிதழ்களுக்கான சேவை காலக்கெடு (SLA) என்ன?',
      a: 'Under the Tamil Nadu Right to Services framework: Income Certificates are issued within 7 working days, Community Certificates within 15 working days, and Residence Certificates within 3 working days.',
      aTa: 'தமிழ்நாடு சேவை பெறும் உரிமை விதிகளின்படி: வருமானச் சான்றிதழ் 7 வேலை நாட்களிலும், சாதிச் சான்றிதழ் 15 வேலை நாட்களிலும், இருப்பிடச் சான்றிதழ் 3 வேலை நாட்களிலும் வழங்கப்படும்.'
    },
    {
      q: 'How does the GovAI Assistant check my scheme eligibility?',
      qTa: 'GovAI உதவியாளர் எனது திட்ட தகுதியை எவ்வாறு சரிபார்க்கிறது?',
      a: 'The GovAI Assistant uses Retrieval-Augmented Generation (RAG) directly grounded in official Tamil Nadu Government Gazettes to match your age, district, income, and educational profile against eligibility criteria.',
      aTa: 'அதிகாரப்பூர்வ தமிழ்நாடு அரசாணைகளின் அடிப்படையில் உங்கள் வயது, வருமானம், மாவட்டம் மற்றும் கல்வித் தகுதியை ஆய்வு செய்து உடனடி வழிகாட்டலை வழங்குகிறது.'
    },
    {
      q: 'What should I do if my application exceeds statutory SLA deadlines?',
      qTa: 'விண்ணப்ப காலக்கெடு மீறப்பட்டால் என்ன செய்வது?',
      a: 'GovAI Nexus automatically flags delayed applications to the District Collector and Department HOD. You can also file a priority appeal directly by dialing 1100 or using the Grievance Redressal tab.',
      aTa: 'காலக்கெடு மீறப்பட்டால் அமைப்பு தானாகவே மாவட்ட ஆட்சியருக்கு எச்சரிக்கை விடுக்கிறது. நீங்கள் 1100 என்ற எண்ணை அழைத்தோ அல்லது குறைதீர்ப்பு தளம் மூலமாகவோ உடனடியாக முறையிடலாம்.'
    }
  ];

  const departmentContacts = [
    { dept: 'Revenue & Disaster Management', email: 'revenue.help@tn.gov.in', phone: '044-25671234', address: 'Ezhilagam, Chepauk, Chennai - 600005' },
    { dept: 'Social Welfare & Women Empowerment', email: 'socialwelfare.help@tn.gov.in', phone: '044-28524455', address: 'Panagal Maligai, Saidapet, Chennai - 600015' },
    { dept: 'Tamil Nadu e-Governance Agency (TNeGA)', email: 'support.govai@tn.gov.in', phone: '044-40344400', address: 'PT Lee Chengalvaraya Naicker Building, Chennai - 600002' },
    { dept: 'Commercial Taxes & Registration', email: 'ctd.helpdesk@tn.gov.in', phone: '044-24640160', address: '100 Feet Road, Gandhinagar, Chennai - 600028' }
  ];

  const helplines = [
    { label: 'CM Helpline', num: '1100', desc: '24/7 Chief Minister Special Grievance Redressal', featured: true, tone: 'text-foreground' },
    { label: 'Women Helpline', num: '181', desc: 'Toll-free 24/7 Women safety and welfare support', featured: false, tone: 'text-primary' },
    { label: 'e-Sevai Tech Support', num: '1800-425-1333', desc: 'Digital certificates & application inquiries', featured: false, tone: 'text-info' },
    { label: 'Health Scheme (CMCHIS)', num: '104 / 108', desc: 'Medical emergency and cashless hospitalization', featured: false, tone: 'text-success' },
  ];

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-8 space-y-10">
      {/* Header */}
      <header className="space-y-3 animate-fade-up">
        <Badge variant="secondary" className="uppercase tracking-wider">
          {isTamil ? 'குடிமக்கள் உதவி மையம்' : 'Help & Citizen Support'}
        </Badge>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-foreground tracking-tight">
          {isTamil ? 'தொடர்பு & ' : 'Citizen Contact & '}
          <span className="text-gradient">{isTamil ? 'உதவி மையம்' : 'Help Centre'}</span>
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {isTamil
            ? 'அரசுத் துறை தொலைபேசி எண்கள், உதவி மையங்கள், அடிக்கடி கேட்கப்படும் கேள்விகள் மற்றும் கருத்துப் பதிவு வசதி.'
            : 'Get in touch with department help desks, district collectorate helplines, explore FAQs, or submit feedback and service requests.'}
        </p>
      </header>

      {/* Emergency & Key Helplines Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        {helplines.map((h, i) => (
          <Card
            key={h.label}
            variant={h.featured ? 'gradient' : 'default'}
            interactive
            className={cn(
              'p-6 space-y-2 h-full animate-fade-up',
              h.featured && 'border-accent/45 bg-[linear-gradient(145deg,color-mix(in_oklab,var(--accent)_26%,var(--card)),var(--card))]'
            )}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className={cn('text-[10px] uppercase font-bold tracking-wider', h.featured ? 'text-accent-foreground' : h.tone)}>
              {h.label}
            </span>
            <div className={cn('font-heading text-3xl font-black font-mono tabular-nums', h.featured ? 'text-foreground' : h.tone)}>
              {h.num}
            </div>
            <p className="text-xs text-muted-foreground">{h.desc}</p>
          </Card>
        ))}
      </div>

      {/* Main 2-Column: FAQs and Feedback Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Frequently Asked Questions */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
            <HelpCircle className="size-5 text-primary" />
            <span>Frequently Asked Questions (FAQs)</span>
          </h2>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <Card key={i} variant="default" className="overflow-hidden p-0 transition-all">
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  aria-expanded={activeFaq === i}
                  className={cn(
                    'w-full p-4 sm:p-5 text-left flex justify-between items-center gap-3 font-bold text-xs sm:text-sm transition-colors outline-none',
                    'text-foreground hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40'
                  )}
                >
                  <span>{isTamil ? faq.qTa : faq.q}</span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 transition-transform duration-300',
                      activeFaq === i ? 'rotate-180 text-primary' : 'text-muted-foreground'
                    )}
                  />
                </button>
                {activeFaq === i && (
                  <div className="px-5 pb-5 text-xs text-muted-foreground leading-relaxed border-t border-border pt-3 animate-fade-in">
                    {isTamil ? faq.aTa : faq.a}
                  </div>
                )}
              </Card>
            ))}
          </div>

          <Card
            variant="gradient"
            className="p-5 border-primary/25 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6"
          >
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-xs text-foreground">Have a specific unresolved grievance?</h3>
              <p className="text-xs text-muted-foreground">
                File a tracked statutory complaint with the concerned department officer.
              </p>
            </div>
            <Button variant="gradient" size="default" onClick={onNavigateToGrievance} className="shrink-0 text-xs">
              File a Grievance →
            </Button>
          </Card>
        </section>

        {/* Right Column: Support & Feedback Form */}
        <section className="lg:col-span-5">
          <Card variant="glass" className="glass-sheen p-6 sm:p-8 space-y-4">
            <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
              <MessageSquare className="size-5 text-primary" />
              <span>Submit Support / Feedback</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Share service feedback or request technical guidance from the TNeGA support team:
            </p>

            {feedbackSent ? (
              <div
                role="status"
                className="p-6 rounded-xl border border-success/25 bg-success/10 text-center space-y-3 animate-scale-in"
              >
                <CheckCircle2 className="size-10 text-success mx-auto" />
                <h3 className="font-heading font-bold text-sm text-foreground">Thank You! Feedback Received</h3>
                <p className="text-xs text-muted-foreground">
                  Your reference ID is <strong className="text-foreground">TN-FEED-2026-904</strong>. Our support desk will review your submission shortly.
                </p>
                <Button variant="success" size="sm" onClick={() => setFeedbackSent(false)}>
                  Submit Another
                </Button>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-3 text-xs">
                <div className="space-y-1.5">
                  <Label htmlFor="fb-name">Your Full Name</Label>
                  <Input
                    id="fb-name"
                    type="text"
                    required
                    value={feedbackData.name}
                    onChange={(e) => setFeedbackData({ ...feedbackData, name: e.target.value })}
                    placeholder="e.g. S. Karthikeyan"
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fb-phone">Mobile Number</Label>
                  <Input
                    id="fb-phone"
                    type="tel"
                    required
                    value={feedbackData.phone}
                    onChange={(e) => setFeedbackData({ ...feedbackData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fb-dept">Relevant Department</Label>
                  <select
                    id="fb-dept"
                    value={feedbackData.department}
                    onChange={(e) => setFeedbackData({ ...feedbackData, department: e.target.value })}
                    className="h-10 w-full rounded-xl border border-input bg-background/70 px-3 text-xs outline-none transition-[box-shadow,border-color] focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-ring/35"
                  >
                    <option value="Revenue">Revenue &amp; Disaster Management</option>
                    <option value="Social Welfare">Social Welfare &amp; Women Empowerment</option>
                    <option value="TNeGA">Tamil Nadu e-Governance Agency</option>
                    <option value="Agriculture">Agriculture &amp; Farmers Welfare</option>
                    <option value="Registration">Commercial Taxes &amp; Registration</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="fb-msg">Feedback / Issue Details</Label>
                  <Textarea
                    id="fb-msg"
                    rows={4}
                    required
                    value={feedbackData.message}
                    onChange={(e) => setFeedbackData({ ...feedbackData, message: e.target.value })}
                    placeholder="Describe your query or suggestion..."
                    className="rounded-xl resize-none"
                  />
                </div>

                <Button type="submit" variant="gradient" size="lg" className="w-full">
                  <Send className="size-4" />
                  <span>Send Request</span>
                </Button>
              </form>
            )}
          </Card>
        </section>
      </div>

      {/* Department Directory Table */}
      <Card variant="default" className="p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
          <Building2 className="size-5 text-primary" />
          <span>Major State Department Contact Directory</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 items-stretch">
          {departmentContacts.map((contact, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-secondary/50 border border-border space-y-2 text-xs h-full elevate"
            >
              <h3 className="font-heading font-bold text-sm text-foreground">{contact.dept}</h3>
              <div className="space-y-1 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="size-3.5 text-primary shrink-0" />
                  <a href={`tel:${contact.phone}`} className="font-mono hover:text-primary transition-colors">
                    {contact.phone}
                  </a>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="size-3.5 text-primary shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-primary transition-colors break-all">
                    {contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="size-3.5 text-primary shrink-0 mt-0.5" />
                  <span>{contact.address}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
