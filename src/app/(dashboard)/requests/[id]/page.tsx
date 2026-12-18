import { notFound, redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { RequestTrackerClient } from "@/features/requests/RequestTrackerClient";
import { getSession } from "@/server/auth/session";
import { ForbiddenError, NotFoundError } from "@/server/http/errors";
import { getRequestDetail } from "@/server/services/requests.service";
import type { RequestDetail } from "@/shared/types/requests";
import { uuidParamSchema } from "@/shared/validators/requests";

export const dynamic = "force-dynamic";

export default async function RequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const parsedId = uuidParamSchema.safeParse(id);
  if (!parsedId.success) {
    notFound();
  }

  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/requests/${parsedId.data}`)}`);
  }

  let detail: RequestDetail | null = null;
  let forbidden = false;

  try {
    detail = await getRequestDetail(parsedId.data, {
      id: session.user.id,
      role: session.user.role,
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    if (error instanceof ForbiddenError) {
      forbidden = true;
    } else {
      throw error;
    }
  }

  if (forbidden || !detail) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="rounded-3xl border border-border/80 bg-white p-6 text-center shadow-soft-md sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-roadix-red/20 bg-roadix-red-soft text-roadix-red shadow-soft-xs">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="mt-4 flex justify-center">
            <Badge variant="softRed" dot>
              Access denied
            </Badge>
          </div>
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-roadix-navy-deep sm:text-3xl">
            You cannot view this request
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            Only the driver who created this help request, the assigned mechanic,
            or ROADIX support can view its details.
          </p>
          <div className="mt-7 flex justify-center">
            <ChamferButton
              href="/sos"
              label="Go to Help Request"
              variant="navy"
              size="lg"
            />
          </div>
        </div>
      </div>
    );
  }

  return <RequestTrackerClient initialRequest={detail} />;
}
