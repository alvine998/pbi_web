import { Shield, Camera, Database, Lock, Users, FileText, Mail, AlertCircle, Newspaper, Smartphone, Globe } from 'lucide-react';

export default function PrivacyPolicyPoshbloc() {
  const sections = [
    {
      id: 'introduction',
      title: 'Introduction',
      icon: FileText,
      content: 'This Privacy Policy describes how Poshbloc ("we," "us," or "our") collects, uses, stores, shares, and otherwise processes personal information when you use the Poshbloc mobile application (the "App") available on the Google Play Store. By using the App, you agree to the collection and use of information in accordance with this Privacy Policy. If you do not agree, please do not use the App.'
    },
    {
      id: 'information-we-collect',
      title: 'Information We Collect',
      icon: Database,
      subsections: [
        {
          subtitle: 'Account and Registration Information',
          content: 'When you create an account, we collect your name, email address, phone number, and any other information you voluntarily provide during registration or while updating your profile.'
        },
        {
          subtitle: 'Profile Information',
          content: 'You may choose to add a profile photo, display name, bio, and preferences. Profile photos you upload are stored securely on our servers.'
        },
        {
          subtitle: 'News and Content Activity',
          content: 'We collect information about the articles you read, save, share, or bookmark; the categories and topics you follow; search queries you enter; and your general interaction with news content within the App. This data helps us personalize your experience and improve content recommendations.'
        },
        {
          subtitle: 'Device and Technical Information',
          content: 'We automatically collect device type, operating system version, unique device identifiers, IP address, browser type, language preferences, time zone, and crash/error logs. This information is used for diagnostics, performance monitoring, and security.'
        },
        {
          subtitle: 'Location Information',
          content: 'With your consent, we may collect approximate location data (country and region level) to deliver locally relevant news and content. We do not collect precise GPS location unless you explicitly grant permission.'
        },
        {
          subtitle: 'Camera and Media Access',
          content: 'If you choose to use our camera feature (e.g., to take a profile photo), we request permission to access your device camera. The camera is only activated when you initiate photo capture. We do not continuously monitor or record camera activity.'
        }
      ]
    },
    {
      id: 'camera-policy',
      title: 'Camera and Photo Permissions',
      icon: Camera,
      content: 'Our App may request access to your device camera for profile photo capture. This permission:',
      bulletPoints: [
        'Is only requested when you actively choose to take a new profile photo',
        'Is never used to monitor, record, or access your camera without your explicit action',
        'Is limited strictly to photo capture for profile purposes',
        'Can be revoked at any time through your device settings',
        'Is immediately released once you close the camera feature or exit the App'
      ]
    },
    {
      id: 'notifications',
      title: 'Push Notifications',
      icon: Smartphone,
      content: 'Poshbloc may send push notifications to keep you informed about breaking news, trending stories, and updates related to topics you follow. You can manage or disable push notifications at any time through your device settings or within the App. Disabling notifications will not affect your ability to use the App.'
    },
    {
      id: 'how-we-use',
      title: 'How We Use Your Information',
      icon: Users,
      bulletPoints: [
        'To create, manage, and secure your user account',
        'To deliver, personalize, and recommend news content based on your interests and reading behavior',
        'To send push notifications about breaking news, trending topics, and updates you have opted into',
        'To improve the App\'s functionality, content quality, and overall user experience',
        'To display locally relevant news based on your approximate location (with your consent)',
        'To communicate with you about account updates, security alerts, and service changes',
        'To provide customer support and respond to your inquiries',
        'To detect, prevent, and address fraud, abuse, and technical issues',
        'To comply with legal obligations and enforce our terms of service',
        'To generate aggregated, anonymized analytics to understand overall usage trends'
      ]
    },
    {
      id: 'news-content',
      title: 'News Content and Third-Party Sources',
      icon: Newspaper,
      content: 'Poshbloc aggregates and displays news articles, stories, and media from various third-party publishers and content providers. Please note:',
      bulletPoints: [
        'News articles and content are sourced from third-party publishers and may link to external websites',
        'When you click on an external link, you leave the Poshbloc App and are subject to the privacy policy of the external site',
        'We are not responsible for the privacy practices or content of third-party websites or publishers',
        'Content recommendations are generated based on your reading activity and preferences within the App',
        'We may collect limited analytics data about how you interact with news content to improve recommendations'
      ]
    },
    {
      id: 'data-security',
      title: 'Data Security',
      icon: Lock,
      content: 'We take the security of your personal information seriously and implement industry-standard measures to protect it:',
      bulletPoints: [
        'All data transmission is encrypted using HTTPS/TLS protocols',
        'Passwords are securely hashed and never stored in plain text',
        'Access to personal data is restricted to authorized personnel on a need-to-know basis',
        'We conduct regular security assessments and vulnerability testing',
        'We maintain appropriate physical, technical, and administrative safeguards',
        'Data is stored on secure cloud servers with access controls and monitoring'
      ]
    },
    {
      id: 'data-sharing',
      title: 'Data Sharing and Disclosure',
      icon: Users,
      content: 'We do not sell, rent, or trade your personal information to third parties. We may share your information only in the following limited circumstances:',
      bulletPoints: [
        'With your explicit consent or at your direct request',
        'With trusted service providers who assist us in operating the App (e.g., cloud hosting, analytics, push notification services), bound by strict confidentiality agreements',
        'When required by law, regulation, legal process, or government request',
        'To protect the rights, safety, or property of Poshbloc, our users, or the public',
        'In connection with a merger, acquisition, or sale of assets, with prior notice to you',
        'In aggregated, anonymized form that cannot be used to identify you individually'
      ]
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      icon: Database,
      content: 'We retain your personal information for as long as your account is active or as necessary to provide you with our services. Specifically:',
      bulletPoints: [
        'Account data is retained while your account remains active',
        'Reading history and preferences are retained to power personalized recommendations',
        'You may request deletion of your account and associated personal data at any time',
        'Some data may be retained for a limited period after account deletion for legal compliance, fraud prevention, or security purposes',
        'Aggregated and anonymized data may be retained indefinitely as it cannot be linked back to you'
      ]
    },
    {
      id: 'your-rights',
      title: 'Your Rights and Choices',
      icon: Shield,
      bulletPoints: [
        'Access: You can view and review your personal information through your account settings',
        'Correction: You can update or correct your personal information at any time within the App',
        'Deletion: You can request deletion of your account and all associated personal data',
        'Data Portability: You may request a copy of your personal data in a commonly used, machine-readable format',
        'Notification Preferences: You can manage push notification and communication preferences in your device or App settings',
        'Location Consent: You can revoke location access at any time through your device settings',
        'Camera Permission: You can revoke camera access through your device settings',
        'Cookie and Tracking Controls: You can manage cookies and similar tracking technologies through your browser or device settings'
      ]
    },
    {
      id: 'childrens-privacy',
      title: 'Children\'s Privacy',
      icon: AlertCircle,
      content: 'Poshbloc is not directed to children under the age of 13 (or the applicable minimum age in your jurisdiction). We do not knowingly collect personal information from children. If we become aware that we have inadvertently collected personal information from a child under the applicable age, we will take prompt steps to delete such information. If you believe a child has provided us with personal information, please contact us immediately.'
    },
    {
      id: 'third-party',
      title: 'Third-Party Links and Services',
      icon: Globe,
      content: 'The Poshbloc App may contain links to third-party websites, articles, and services operated by independent publishers and other providers. This Privacy Policy does not apply to those third-party sites or services. We encourage you to review the privacy policies of any third-party site you visit through the App. We are not responsible for the privacy practices or content of external sites.'
    },
    {
      id: 'changes',
      title: 'Changes to This Privacy Policy',
      icon: FileText,
      content: 'We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. When we make material changes, we will notify you by posting the updated policy within the App and updating the "Last Updated" date at the top of this page. We encourage you to review this Privacy Policy periodically. Your continued use of the App after any changes constitutes your acceptance of the updated Privacy Policy.'
    },
    {
      id: 'contact',
      title: 'Contact Us',
      icon: Mail,
      content: 'If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us at:'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-3 rounded-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Poshbloc Privacy Policy</h1>
              <p className="text-gray-600 mt-1">Last Updated: June 2026</p>
            </div>
          </div>
          <p className="text-gray-700 leading-relaxed">
            At Poshbloc, your privacy matters. This Privacy Policy explains how we collect, use, protect, and share your personal information when you use the Poshbloc news application on the Google Play Store.
          </p>
        </div>

        {/* Table of Contents */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Table of Contents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
              >
                &bull; {section.title}
              </a>
            ))}
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="space-y-6">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.id}
                id={section.id}
                className="bg-white rounded-lg shadow-md p-8 scroll-mt-8"
              >
                <div className="flex items-center gap-3 mb-4">
                  <Icon className="w-6 h-6 text-blue-600" />
                  <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                </div>

                {section.content && (
                  <p className="text-gray-700 leading-relaxed mb-4">{section.content}</p>
                )}

                {section.subsections && (
                  <div className="space-y-4 mb-4">
                    {section.subsections.map((subsection, idx) => (
                      <div key={idx} className="border-l-4 border-blue-400 pl-4">
                        <h3 className="font-semibold text-gray-900 mb-2">{subsection.subtitle}</h3>
                        <p className="text-gray-700 leading-relaxed">{subsection.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {section.bulletPoints && (
                  <ul className="space-y-3">
                    {section.bulletPoints.map((point, idx) => (
                      <li key={idx} className="flex gap-3">
                        <span className="text-blue-600 font-bold mt-1">&bull;</span>
                        <span className="text-gray-700 leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {section.id === 'contact' && (
                  <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-gray-800 font-semibold">Email: privacy@poshbloc.com</p>
                    <p className="text-gray-800 font-semibold">Support Team: support@poshbloc.com</p>
                    <p className="text-gray-600 mt-2 text-sm">
                      We will respond to privacy-related requests within 30 days.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Note */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 mt-8 border border-blue-200">
          <p className="text-gray-700 text-sm leading-relaxed">
            By using Poshbloc, you acknowledge that you have read and understood this Privacy Policy.
            If you do not agree with our privacy practices, please do not use the App. Your continued
            use of the App constitutes your acceptance of this Privacy Policy and any future updates.
          </p>
          <p className="text-gray-900 font-bold mt-4">
            Poshbloc Privacy Policy
          </p>
          <p className="text-gray-700 text-sm mt-1">
            Developer: Poshbloc
          </p>
        </div>
      </div>
    </div>
  );
}
