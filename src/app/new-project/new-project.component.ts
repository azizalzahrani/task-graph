import { ChangeDetectionStrategy, Component, computed, inject, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { translations } from '../../i18n';
import { ProjectService } from '../../services/project.service';
import { LanguageService } from '../../services/language.service';

interface ProjectTemplate {
  id: keyof typeof translations['en']['templates'];
  content: {
    en: string;
    ar: string;
  };
}

const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: 'saudiGovApp',
    content: {
      en: `I need to plan a project for a new full-stack application for a Saudi government agency.
Key requirements:
- Frontend must be built with Next.js for performance and SEO.
- Backend services will be hosted on Azure, utilizing Azure Functions and Cosmos DB.
- The application must comply with Saudi Data and AI Authority (SDAIA) and National Data Management Office (NDMO) regulations.
- All user data must be hosted within data centers located in Saudi Arabia.
- The UI/UX needs to be modern, accessible, and fully bilingual (Arabic/English).
- Authentication must be integrated with the National Single Sign-On (Nafath).`,
      ar: `أحتاج إلى تخطيط مشروع لتطبيق جديد متكامل (full-stack) لهيئة حكومية سعودية.
المتطلبات الرئيسية:
- الواجهة الأمامية يجب أن تُبنى باستخدام Next.js لتحقيق أفضل أداء وتهيئة لمحركات البحث.
- خدمات الواجهة الخلفية ستستضاف على Azure، باستخدام Azure Functions و Cosmos DB.
- يجب أن يمتثل التطبيق للوائح الهيئة السعودية للبيانات والذكاء الاصطناعي (SDAIA) ومكتب إدارة البيانات الوطنية (NDMO).
- يجب استضافة جميع بيانات المستخدمين داخل مراكز بيانات تقع في المملكة العربية السعودية.
- يجب أن تكون واجهة المستخدم وتجربة المستخدم حديثة، سهلة الوصول، وثنائية اللغة بالكامل (عربي/إنجليزي).
- يجب دمج المصادقة مع النفاذ الوطني الموحد (نفـاذ).`
    }
  },
  {
    id: 'angularMigration',
    content: {
      en: `Project plan to migrate an existing enterprise legacy application's frontend to modern Angular.
Project scope:
- Upgrade from an old version of AngularJS to the latest Angular with standalone components.
- The application is complex with over 100 components and multiple feature modules.
- Refactor state management to use signals instead of NgRx.
- The backend API will remain the same. The goal is a like-for-like frontend replacement with improved performance and maintainability.
- The infrastructure is hosted on Google Cloud Platform (GCP).
- We need to ensure minimal disruption to existing users during the rollout.`,
      ar: `خطة مشروع لترحيل الواجهة الأمامية لتطبيق مؤسسي قديم إلى Angular الحديث.
نطاق المشروع:
- الترقية من إصدار قديم لـ AngularJS إلى أحدث إصدار من Angular مع المكونات المستقلة (standalone components).
- التطبيق معقد ويحتوي على أكثر من 100 مكون ووحدات ميزات متعددة.
- إعادة هيكلة إدارة الحالة (state management) لاستخدام signals بدلاً من NgRx.
- ستبقى واجهة برمجة التطبيقات الخلفية (backend API) كما هي. الهدف هو استبدال الواجهة الأمامية بواجهة مطابقة مع تحسين الأداء وقابلية الصيانة.
- البنية التحتية مستضافة على Google Cloud Platform (GCP).
- نحتاج إلى ضمان الحد الأدنى من التعطيل للمستخدمين الحاليين أثناء عملية الإطلاق.`
    }
  },
  {
    id: 'serverlessApi',
    content: {
      en: `I'm designing a new backend for a mobile application using a serverless microservices architecture on AWS.
Technical specifications:
- The architecture will be built using AWS Lambda, API Gateway, and DynamoDB.
- It needs to be highly scalable to handle potentially millions of users.
- This is a non-government, consumer-facing application.
- Key microservices to plan for include: User Authentication, Profile Management, and a real-time notification service.
- The project involves setting up CI/CD pipelines using AWS CodePipeline for automated deployments.
- The API needs to be secure, well-documented, and cost-effective.`,
      ar: `أقوم بتصميم واجهة خلفية جديدة لتطبيق جوال باستخدام بنية الخدمات المصغرة بدون خوادم (serverless microservices) على AWS.
المواصفات الفنية:
- سيتم بناء البنية باستخدام AWS Lambda و API Gateway و DynamoDB.
- يجب أن تكون قابلة للتوسع بشكل كبير للتعامل مع ملايين المستخدمين المحتملين.
- هذا تطبيق موجه للمستهلكين وغير حكومي.
- الخدمات المصغرة الرئيسية التي يجب التخطيط لها تشمل: مصادقة المستخدمين، إدارة الملفات الشخصية، وخدمة إشعارات في الوقت الفعلي.
- يتضمن المشروع إعداد خطوط أنابيب CI/CD باستخدام AWS CodePipeline للنشر التلقائي.
- يجب أن تكون واجهة برمجة التطبيقات آمنة، موثقة جيدًا، وفعالة من حيث التكلفة.`
    }
  },
  {
    id: 'personalBlog',
    content: {
      en: `Plan for a high-end, modern personal blog.
Tech Stack & Features:
- Frontend: Next.js with App Router for static site generation (SSG).
- Styling: Tailwind CSS.
- Content: A headless CMS (like Sanity or Contentful).
- Deployment: Vercel for seamless CI/CD and global CDN.
- Key Features: Perfect Lighthouse scores, advanced SEO, MDX support, automatic image optimization, theme switching (light/dark mode), and newsletter integration.`,
      ar: `خطة لمدونة شخصية حديثة وعالية المواصفات.
التقنيات والميزات:
- الواجهة الأمامية: Next.js مع App Router لتوليد المواقع الثابتة (SSG).
- التنسيق: Tailwind CSS.
- المحتوى: نظام إدارة محتوى بدون رأس (Headless CMS) مثل Sanity أو Contentful.
- النشر: Vercel لـ CI/CD سلس وشبكة توصيل محتوى عالمية (CDN).
- الميزات الرئيسية: تحقيق درجات مثالية في Lighthouse، تحسينات متقدمة لمحركات البحث (SEO)، دعم MDX، تحسين تلقائي للصور، إمكانية التبديل بين المظهر الفاتح والداكن، ودمج الاشتراك في النشرة الإخبارية.`
    }
  },
  {
    id: 'saudiCompanyWebsite',
    content: {
        en: `Plan a professional corporate website for a Saudi company.
Scope:
- Objective: Create a clean, modern, and professional online presence.
- Technology: Use a popular CMS like WordPress for easy content updates, or build a static site with Astro for performance.
- Features: Standard pages including Home, About Us, Services/Products, and a Contact Us form.
- Design: Must be fully responsive, bilingual (Arabic/English), and reflect the company's brand identity.`,
        ar: `خطة لإنشاء موقع إلكتروني احترافي لشركة سعودية.
النطاق:
- الهدف: إنشاء وجود رقمي احترافي، نظيف، وحديث.
- التقنية: استخدام نظام إدارة محتوى شائع مثل WordPress لتسهيل تحديث المحتوى، أو بناء موقع ثابت باستخدام Astro لتحسين الأداء.
- الميزات: صفحات قياسية تشمل الرئيسية، من نحن، الخدمات/المنتجات، ونموذج اتصل بنا.
- التصميم: يجب أن يكون متجاوبًا بالكامل مع جميع الأجهزة، ثنائي اللغة (عربي/إنجليزي)، ويعكس هوية العلامة التجارية للشركة.`
    }
  },
  {
    id: 'saudiCompanyAi',
    content: {
        en: `Project plan for a customized Saudi-based company website with a built-in AI engine on Google Cloud.
Project Details:
- Frontend: Modern Angular for a robust UI.
- Backend & Hosting: Entirely on Google Cloud Platform (GCP), using Cloud Run and Firestore.
- AI Engine: Develop a custom AI engine using Vertex AI and Gemini models to power a customer support chatbot and provide personalized content.
- Compliance: Must adhere to Saudi Arabia's CITC regulations and NDMO framework.
- Data Residency: All data to be stored and processed in GCP's Saudi Arabia cloud region.`,
        ar: `خطة مشروع لموقع شركة سعودية مخصص مع محرك ذكاء اصطناعي مدمج على Google Cloud.
تفاصيل المشروع:
- الواجهة الأمامية: Angular الحديثة لواجهة مستخدم قوية.
- الواجهة الخلفية والاستضافة: بالكامل على Google Cloud Platform (GCP)، باستخدام Cloud Run و Firestore.
- محرك الذكاء الاصطناعي: تطوير محرك ذكاء اصطناعي مخصص باستخدام Vertex AI ونماذج Gemini لتشغيل روبوت محادثة لدعم العملاء وتقديم محتوى مخصص.
- الامتثال: يجب الالتزام بلوائح هيئة الاتصالات وتقنية المعلومات (CITC) وإطار عمل مكتب إدارة البيانات الوطنية (NDMO).
- إقامة البيانات: سيتم تخزين ومعالجة جميع البيانات في منطقة Google Cloud في المملكة العربية السعودية.`
    }
  }
];


@Component({
  selector: 'app-new-project',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './new-project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NewProjectComponent {
  projectService = inject(ProjectService);
  languageService = inject(LanguageService);
  
  idea: WritableSignal<string> = signal('');
  
  isLoading = this.projectService.isLoading;
  error = this.projectService.error;
  
  templates = PROJECT_TEMPLATES;
  lang = this.languageService.lang;
  t = this.languageService.t;

  loadTemplate(event: Event): void {
    const selectElement = event.target as HTMLSelectElement;
    const templateId = selectElement.value;
    if (!templateId) {
      this.idea.set('');
      return;
    }
    const selectedTemplate = this.templates.find(t => t.id === templateId);
    if (selectedTemplate) {
      this.idea.set(selectedTemplate.content[this.lang()]);
    }
  }

  generatePlan(): void {
    this.projectService.createProject(this.idea(), this.lang(), this.t().error);
  }
}
