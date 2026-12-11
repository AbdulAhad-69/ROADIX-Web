import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="font-mono text-xs font-medium tracking-[0.12em] text-roadix-red uppercase">
          [ 403 {"//"} ACCESS RESTRICTED ]
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-roadix-navy-deep">
          You do not have access to this SOS request
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only the motorist who created this request, the assigned mechanic, or
          ROADIX Operations can inspect its dispatch details.
        </p>
        <Link
          href="/sos"
          className="mt-6 inline-block border border-roadix-navy bg-roadix-navy px-5 py-2.5 font-mono text-xs font-medium text-white uppercase transition hover:bg-roadix-red"
        >
          Create New SOS
        </Link>
      </div>
    );
  }

  return <RequestTrackerClient initialRequest={detail} />;
}
