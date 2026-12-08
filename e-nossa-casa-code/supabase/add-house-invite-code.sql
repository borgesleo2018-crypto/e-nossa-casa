-- Código da casa para convidar moradores (rode no Supabase: SQL Editor > New query > cole tudo > Run)
-- Não apaga dados: só adiciona a coluna invite_code e gera um código
-- para as casas que já existem (como a IsadoraLeo).
alter table public.homes add column if not exists invite_code text unique;

-- Gera um código de 6 letras/números para cada casa sem código.
-- O loop evita colisão: se o código já existir, tenta outro.
do $$
declare
  r record;
  novo text;
  tentativas int;
begin
  for r in select id from public.homes where invite_code is null loop
    tentativas := 0;
    loop
      novo := upper(substr(md5(random()::text), 1, 6));
      tentativas := tentativas + 1;
      begin
        update public.homes set invite_code = novo where id = r.id;
        exit;
      exception when unique_violation then
        if tentativas > 20 then raise exception 'Não consegui gerar um código único para a casa %', r.id; end if;
      end;
    end loop;
  end loop;
end $$;
