-- Allow business members to view other members of their own business.
DROP POLICY IF EXISTS "Business members can view same-business memberships"
ON public.business_members;

CREATE POLICY "Business members can view same-business memberships"
ON public.business_members
FOR SELECT
TO authenticated
USING (
  public.is_business_member(business_id)
);

-- Secure helper: check whether two users belong to the same business.
CREATE OR REPLACE FUNCTION public.can_view_business_member_profile(
  target_user_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.business_members AS target_member
    INNER JOIN public.business_members AS viewer_member
      ON viewer_member.business_id = target_member.business_id
    WHERE target_member.user_id = target_user_id
      AND viewer_member.user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.can_view_business_member_profile(uuid)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.can_view_business_member_profile(uuid)
TO authenticated;

-- Allow viewing profiles only within the same business.
DROP POLICY IF EXISTS "Business members can view same-business profiles"
ON public.profiles;

CREATE POLICY "Business members can view same-business profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  public.can_view_business_member_profile(id)
);