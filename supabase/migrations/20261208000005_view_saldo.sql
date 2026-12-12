-- =============================================================================
-- View saldo per pos kas. Saldo tidak pernah disimpan di kolom.
-- security_invoker = true -> view tunduk pada RLS pemanggil, jadi anon
-- tidak bisa membacanya (anon juga tidak diberi GRANT).
-- =============================================================================

create view public.v_saldo_pos
with (security_invoker = true)
as
select
  p.id,
  p.nama,
  p.deskripsi,
  p.aktif,
  p.saldo_awal,
  coalesce(sum(t.nominal) filter (where t.jenis = 'masuk'), 0)::numeric(15, 2)  as total_masuk,
  coalesce(sum(t.nominal) filter (where t.jenis = 'keluar'), 0)::numeric(15, 2) as total_keluar,
  (
    p.saldo_awal
    + coalesce(sum(t.nominal) filter (where t.jenis = 'masuk'), 0)
    - coalesce(sum(t.nominal) filter (where t.jenis = 'keluar'), 0)
  )::numeric(15, 2) as saldo
from public.pos_kas p
left join public.transaksi t
  on t.pos_kas_id = p.id
 and t.deleted_at is null
group by p.id;

comment on view public.v_saldo_pos is
  'saldo = saldo_awal + total masuk - total keluar (tanpa transaksi soft delete).';
