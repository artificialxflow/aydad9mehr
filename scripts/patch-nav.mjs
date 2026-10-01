import fs from "fs";

function patchHome() {
  let home = fs.readFileSync("components/user/HomeScreen.tsx", "utf8");
  if (home.includes("useRouter")) return;
  home = home.replace(
    "import React, { useState } from 'react';",
    "import React, { useState } from 'react';\nimport { useRouter } from 'next/navigation';"
  );
  home = home.replace(
    "export const HomeScreen: React.FC = () => {",
    "export const HomeScreen: React.FC = () => {\n  const router = useRouter();"
  );
  home = home.replace(/setActiveTab\('safety'\)/g, "router.push('/safety')");
  home = home.replace(/setActiveTab\('services'\)/g, "router.push('/services')");
  home = home.replace(/\n\s*setActiveTab,/, "");
  fs.writeFileSync("components/user/HomeScreen.tsx", home);
  console.log("HomeScreen patched");
}

function patchProfile() {
  let profile = fs.readFileSync("components/user/ProfileAndContactsScreen.tsx", "utf8");
  if (profile.includes("roleHomePath")) return;
  profile = profile.replace(
    "import React, { useState } from 'react';",
    "import React, { useState } from 'react';\nimport { useRouter } from 'next/navigation';\nimport { roleHomePath } from '@/lib/navigation';"
  );
  profile = profile.replace(
    "export const ProfileAndContactsScreen: React.FC = () => {",
    "export const ProfileAndContactsScreen: React.FC = () => {\n  const router = useRouter();"
  );
  profile = profile.replace(
    /onClick=\{\(\) => setCurrentRole\('(\w+)'\)\}/g,
    "onClick={() => router.push(roleHomePath('$1'))}"
  );
  profile = profile.replace(/\n\s*setCurrentRole,/, "");
  fs.writeFileSync("components/user/ProfileAndContactsScreen.tsx", profile);
  console.log("Profile patched");
}

function patchLawyer() {
  let lawyer = fs.readFileSync("components/lawyer/LawyerApp.tsx", "utf8");
  if (lawyer.includes("lawyerPaths")) return;
  lawyer = lawyer.replace(
    "import React, { useState } from 'react';",
    "import React, { useState } from 'react';\nimport Link from 'next/link';\nimport { lawyerPaths } from '@/lib/navigation';"
  );
  lawyer = lawyer.replace(/\n\s*setLawyerActiveTab,/, "");

  const oldNav = `          {[
            { id: 'cases', label: 'پرونده‌ها', icon: Briefcase },
            { id: 'contracts', label: 'قراردادها', icon: FolderKanban },
            { id: 'consultations', label: 'مشاوره‌ها', icon: PhoneCall },
            { id: 'wallet', label: 'کیف پول', icon: Wallet },
            { id: 'profile', label: 'پروانه من', icon: UserCheck },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = lawyerActiveTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setLawyerActiveTab(item.id as any)}
                className={\`flex flex-col items-center justify-center py-1 rounded-xl transition-all \${
                  isActive ? 'text-purple-400 font-bold' : 'text-[#8E95A9] hover:text-white'
                }\`}
              >
                <div
                  className={\`p-1.5 rounded-xl transition-all \${
                    isActive ? 'bg-purple-600/25 text-purple-400 scale-105' : 'text-[#8E95A9]'
                  }\`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] mt-0.5 whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}`;

  const newNav = `          {[
            { id: 'cases', label: 'پرونده‌ها', icon: Briefcase, href: lawyerPaths.cases },
            { id: 'contracts', label: 'قراردادها', icon: FolderKanban, href: lawyerPaths.contracts },
            { id: 'consultations', label: 'مشاوره‌ها', icon: PhoneCall, href: lawyerPaths.consultations },
            { id: 'wallet', label: 'کیف پول', icon: Wallet, href: lawyerPaths.wallet },
            { id: 'profile', label: 'پروانه من', icon: UserCheck, href: lawyerPaths.profile },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = lawyerActiveTab === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={\`flex flex-col items-center justify-center py-1 rounded-xl transition-all \${
                  isActive ? 'text-purple-400 font-bold' : 'text-[#8E95A9] hover:text-white'
                }\`}
              >
                <div
                  className={\`p-1.5 rounded-xl transition-all \${
                    isActive ? 'bg-purple-600/25 text-purple-400 scale-105' : 'text-[#8E95A9]'
                  }\`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] mt-0.5 whitespace-nowrap">{item.label}</span>
              </Link>
            );
          })}`;

  if (!lawyer.includes(oldNav)) {
    console.error("Lawyer nav block not found");
    process.exit(1);
  }
  lawyer = lawyer.replace(oldNav, newNav);
  fs.writeFileSync("components/lawyer/LawyerApp.tsx", lawyer);
  console.log("LawyerApp patched");
}

function patchAdmin() {
  let admin = fs.readFileSync("components/admin/AdminDashboard.tsx", "utf8");
  if (admin.includes("adminPaths")) return;
  admin = admin.replace(
    "import React, { useState } from 'react';",
    "import React, { useState } from 'react';\nimport Link from 'next/link';\nimport { adminPaths } from '@/lib/navigation';"
  );
  admin = admin.replace(/\n\s*setAdminActiveTab,/, "");

  const replacements = [
    ["dashboard", "داشبورد و آمار کل", "Activity"],
    ["events", "رویدادهای اضطراری", "AlertTriangle"],
    ["specialists", "تأیید مدارک وکلا و متخصصان", "Scale"],
    ["freelance", "پروژه‌ها و قراردادهای فریلنسری", "Briefcase"],
    ["users", "کاربران و شهروندان", "Users"],
    ["blog", "مدیریت وبلاگ و آموزش", "FileText"],
    ["settings", "تنظیمات سامانه", "Settings"],
  ];

  for (const [id] of replacements) {
    const buttonRe = new RegExp(
      `<button\\s+onClick=\\{\\(\\) => setAdminActiveTab\\('${id}'\\)\\}`,
      "g"
    );
    admin = admin.replace(buttonRe, `<Link href={adminPaths.${id}}`);
  }

  // Close matching tags for those nav items: first 7 button->Link need </button> -> </Link>
  // Safer: replace only within the sticky sub-header by converting remaining </button> after Links
  // Do a targeted pass: after href={adminPaths.X} blocks, change the closing tag of that element.
  // We'll convert each nav item by replacing first occurrence of pattern with Link ... </Link>

  // Fix closings: for each adminPaths link, the component still ends with </button>
  // Replace sequence after each Link open until its </button>
  admin = admin.replace(
    /(<Link href=\{adminPaths\.\w+\}[\s\S]*?)(<\/button>)/g,
    "$1</Link>"
  );

  fs.writeFileSync("components/admin/AdminDashboard.tsx", admin);
  console.log("AdminDashboard patched");
}

patchHome();
patchProfile();
patchLawyer();
patchAdmin();
console.log("all patches done");
