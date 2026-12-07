-- Laboratório: vídeo do YouTube exibido antes do passo a passo de cada experimento.
ALTER TABLE public.experiments_content ADD COLUMN IF NOT EXISTS video_url text;
ALTER TABLE public.experiments_content DROP CONSTRAINT IF EXISTS experiments_video_url_youtube;
ALTER TABLE public.experiments_content ADD CONSTRAINT experiments_video_url_youtube
  CHECK (video_url IS NULL OR video_url ~ '^https://(www\.)?(youtube\.com/watch\?v=|youtu\.be/)[A-Za-z0-9_-]{6,20}$');

UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=4jf34GeLrnQ' WHERE experiment_id='volcano';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=XO6uGnx7fgc' WHERE experiment_id='density';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=HiM9DC767Xc' WHERE experiment_id='slime';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=6XEdYA_zCIs' WHERE experiment_id='ph';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=1x_kEYOp7wk' WHERE experiment_id='filtro';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=FQwvdeGXvfc' WHERE experiment_id='bridge';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=Kav7N15zA84' WHERE experiment_id='catapult';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=VbwhaxRmcMA' WHERE experiment_id='tornado';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=Ks_ZOUHs_9Q' WHERE experiment_id='paraquedas';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=MerxvuUjuzo' WHERE experiment_id='fibonacci';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=eEqM1Z4KtIU' WHERE experiment_id='magnet';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=B2fgj6PSy6c' WHERE experiment_id='probability';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=MvX7Ob6y-uM' WHERE experiment_id='circuit';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=JfpjJybVtAg' WHERE experiment_id='binary';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=oylSqYLCupE' WHERE experiment_id='algorithm';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=Uq73iBrbZrE' WHERE experiment_id='binario';
UPDATE public.experiments_content SET video_url='https://www.youtube.com/watch?v=0QKpOnneVzE' WHERE experiment_id='cesar';
