/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";
import { ChannelRouter, ChannelStore, FluxDispatcher, SelectedChannelStore } from "@webpack/common";

const settings = definePluginSettings({
    delay: {
        type: OptionType.SLIDER,
        description: "Delay before opening the text chat, in milliseconds.",
        default: 500,
        markers: [0, 250, 500, 1000, 2000, 5000]
    }
});

let timer: ReturnType<typeof setTimeout> | undefined;

export default definePlugin({
    name: "AutoOpenVoiceTextChat",
    description: "Opens the text chat of a server voice channel when you join it.",
    authors: [
        { name: "Bluscream", id: 467777925790564352n },
        { name: "b1uscr34m", id: 896443818935713853n },
        { name: "Antigravity.AI", id: 0n }
    ],
    settings,

    stop() {
        clearTimeout(timer);
    },

    flux: {
        VOICE_CHANNEL_SELECT({ channelId, currentVoiceChannelId }: { channelId: string | null; currentVoiceChannelId: string | null; }) {
            // Clicking the channel you're already in, like the second click of a double click, keeps the pending open.
            if (channelId && channelId === currentVoiceChannelId) return;
            clearTimeout(timer);
            if (!channelId) return;
            const channel = ChannelStore.getChannel(channelId);
            if (!channel?.guild_id || !channel.isGuildVocal()) return;

            timer = setTimeout(() => {
                if (SelectedChannelStore.getVoiceChannelId() !== channelId) return;
                if (SelectedChannelStore.getChannelId() !== channelId) ChannelRouter.transitionToChannel(channelId);
                FluxDispatcher.dispatch({ type: "CHANNEL_RTC_UPDATE_CHAT_OPEN", channelId, chatOpen: true });
            }, settings.store.delay);
        }
    }
});
