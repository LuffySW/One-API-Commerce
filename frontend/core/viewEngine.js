import ejs from 'ejs';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class ViewEngine {
    constructor(themesPath, defaultTheme = 'default') {
        this.themesPath = themesPath;
        this.sharedPath = path.join(themesPath, 'shared');
        this.currentTheme = defaultTheme;
    }

    setTheme(themeName) {
        this.currentTheme = themeName;
    }

    getThemePath() {
        return path.join(this.themesPath, this.currentTheme);
    }

    async render(viewName, data = {}, layout = 'layout') {
        // ALWAYS use shared templates for HTML structure
        const sharedViewPath = path.join(this.sharedPath, `${viewName}.ejs`);
        const sharedLayoutPath = path.join(this.sharedPath, `${layout}.ejs`);
        
        // Fallback to theme-specific if shared doesn't exist
        const themePath = this.getThemePath();
        const viewPath = fs.existsSync(sharedViewPath) 
            ? sharedViewPath 
            : path.join(themePath, `${viewName}.ejs`);
        const layoutPath = fs.existsSync(sharedLayoutPath) 
            ? sharedLayoutPath 
            : path.join(themePath, `${layout}.ejs`);

        // Check if view exists
        if (!fs.existsSync(viewPath)) {
            throw new Error(`View not found: ${viewPath}`);
        }

        // Pre-render areas if areaManager exists
        let headerContent = '';
        let footerContent = '';
        let sidebarContent = '';
        
        if (data.areaManager) {
            headerContent = await data.areaManager.renderArea('header', this, data);
            footerContent = await data.areaManager.renderArea('footer', this, data);
            sidebarContent = await data.areaManager.renderArea('sidebar', this, data);
        }

        const renderData = {
            ...data,
            theme: this.currentTheme,
            themePath: `/themes/${this.currentTheme}`,
            headerArea: headerContent || '',
            footerArea: footerContent || '',
            sidebarArea: sidebarContent || ''
        };

        // Render view content
        const viewContent = await ejs.renderFile(viewPath, renderData);

        // If layout exists, render with layout
        if (fs.existsSync(layoutPath)) {
            return await ejs.renderFile(layoutPath, {
                ...renderData,
                body: viewContent
            });
        }

        return viewContent;
    }

    async renderPartial(partialName, data = {}) {
        // ALWAYS use shared partials first
        const sharedPartialPath = path.join(this.sharedPath, 'partials', `${partialName}.ejs`);
        
        // Fallback to theme-specific partial if shared doesn't exist
        const themePath = this.getThemePath();
        const themePartialPath = path.join(themePath, 'partials', `${partialName}.ejs`);
        
        const partialPath = fs.existsSync(sharedPartialPath) 
            ? sharedPartialPath 
            : themePartialPath;

        if (!fs.existsSync(partialPath)) {
            throw new Error(`Partial not found: ${partialPath}`);
        }

        return await ejs.renderFile(partialPath, {
            ...data,
            theme: this.currentTheme,
            themePath: `/themes/${this.currentTheme}`
        });
    }
}