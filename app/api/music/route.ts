import { readdir } from "node:fs/promises";
import path from "node:path";
import {
  buildMusicTrack,
  isAudioFile,
  sortMusicTracks,
} from "@/lib/music";

export async function GET() {
  try {
    const musicDirectory = path.join(process.cwd(), "public", "music");
    const entries = await readdir(musicDirectory, { withFileTypes: true });
    const tracks = entries
      .filter((entry) => entry.isFile() && isAudioFile(entry.name))
      .map((entry) => buildMusicTrack(entry.name))
      .sort(sortMusicTracks);

    return Response.json(
      { tracks },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return Response.json(
      { tracks: [] },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
