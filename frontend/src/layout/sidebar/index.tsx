import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { baseLinks } from "@/constants/links";
import { cn } from "@/lib/utils";
import { AutoComplete } from "@/components/autocomplete";

export default function Sidebar({ className }: { className?: string }) {
  const navigate = useNavigate();
  const pathname = useLocation().pathname;

  const services = baseLinks.map(link => {
    if (link.subLinks) {
      return link.subLinks.map(subLink => ({ value: subLink.path, label: link.name + " - " + subLink.name }))
    }

    return { value: link.path!, label: link.name }
  }).flat()

  return (
    <div className={cn("border-r-gray-200 border-r-2 p-4 h-screen overflow-scroll", className)}>
      <div onClick={() => navigate("/")} className="cursor-pointer">
        <p className="text-xs">Inventech for</p>
        <p className="text-3xl">
          {import.meta.env.VITE_APP_NAME}
        </p>
      </div>

      <div className="mt-6" />

      <AutoComplete
        options={services}
        emptyMessage="No results found"
        placeholder="Search service"
        isLoading={false}
        disabled={false}
        onValueChange={(value) => navigate(value.value)}
      />

      <Accordion type="single" collapsible className="w-full mt-6">
        {baseLinks.map((link) => (
          <AccordionItem key={link.name} value={link.name}>
            {!link.path ? (
              <AccordionTrigger
                noArrow={!!link?.subLinks}
                className={cn(
                  "shadow-sm gap-3",
                  pathname.includes(link?.placeholder_path ?? "xyz") &&
                    "bg-[#e2e6ff] shadow-[0_2px_3.5px_0_rgba(0,_0,_0,_0.16)]",
                )}
              >
                <img src={link.iconSrc} alt={link.name} className="w-7 h-7" />
                {link.name}
              </AccordionTrigger>
            ) : (
              <Link to={link.path || ""}>
                <AccordionTrigger
                  noArrow={!!link?.subLinks}
                  className={cn(
                    "shadow-sm gap-3",
                    pathname.includes(link.path) &&
                      "bg-[#e2e6ff] shadow-[0_2px_3.5px_0_rgba(0,_0,_0,_0.16)]",
                  )}
                >
                  <img src={link.iconSrc} alt={link.name} className="w-7 h-7" />
                  {link.name}
                </AccordionTrigger>
              </Link>
            )}

            {link?.subLinks?.length && (
              <AccordionContent className="p-3 px-6 text-lg">
                {link?.subLinks?.map((subLink) => (
                  <Link
                    key={subLink.name}
                    className={cn(
                      "block border-slate-200 border-l-[2px] p-1 px-3 ",
                      pathname === subLink.path && "border-l-2 border-[#7181e7] text-[#7181e7]",
                    )}
                    to={subLink.path}
                  >
                    {subLink.name}
                  </Link>
                ))}
              </AccordionContent>
            )}
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
