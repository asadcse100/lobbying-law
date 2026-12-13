<?php

namespace App\Filament\Resources;

use App\Filament\Resources\EnquiryResource\Pages;
use App\Models\Enquiry;
use App\Models\User;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
use Filament\Resources\Resource;
use Filament\Schemas\Schema;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class EnquiryResource extends Resource
{
    protected static ?string $model = Enquiry::class;

    protected static string|\BackedEnum|null $navigationIcon = 'heroicon-o-inbox';

    protected static \UnitEnum|string|null $navigationGroup = 'CRM';

    protected static ?string $modelLabel = 'Enquiry';

    protected static ?string $pluralModelLabel = 'Enquiries';

    protected static ?string $recordTitleAttribute = 'reference';

    public static function canViewAny(): bool
    {
        return in_array(auth()->user()?->role, User::CRM_VIEW_ROLES, true);
    }

    public static function canView(Model $record): bool
    {
        return in_array(auth()->user()?->role, User::CRM_VIEW_ROLES, true);
    }

    public static function canEdit(Model $record): bool
    {
        return in_array(auth()->user()?->role, User::ENQUIRY_MANAGEMENT_ROLES, true);
    }

    public static function form(Schema $schema): Schema
    {
        return $schema->components([
            TextInput::make('reference')
                ->disabled()
                ->dehydrated(false),
            TextInput::make('name')
                ->disabled()
                ->dehydrated(false),
            TextInput::make('email')
                ->email()
                ->disabled()
                ->dehydrated(false),
            TextInput::make('phone')
                ->disabled()
                ->dehydrated(false),
            TextInput::make('organization')
                ->disabled()
                ->dehydrated(false),
            TextInput::make('country')
                ->disabled()
                ->dehydrated(false),
            TextInput::make('service_category')
                ->disabled()
                ->dehydrated(false),
            Textarea::make('message')
                ->rows(5)
                ->disabled()
                ->dehydrated(false)
                ->columnSpanFull(),
            Select::make('status')
                ->options(Enquiry::STATUSES)
                ->required(),
            Select::make('priority')
                ->options(Enquiry::PRIORITIES)
                ->required(),
            Select::make('assigned_to')
                ->label('Assigned staff member')
                ->relationship(
                    name: 'assignee',
                    titleAttribute: 'name',
                    modifyQueryUsing: fn (Builder $query): Builder => $query
                        ->whereIn('role', User::CRM_VIEW_ROLES)
                        ->where('is_staff', true)
                        ->where('is_active', true),
                )
                ->searchable()
                ->preload()
                ->nullable(),
            Textarea::make('internal_notes')
                ->rows(5)
                ->maxLength(5000)
                ->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('reference')
                    ->label('Reference')
                    ->searchable()
                    ->copyable()
                    ->sortable(),
                TextColumn::make('name')
                    ->searchable()
                    ->limit(32),
                TextColumn::make('organization')
                    ->searchable()
                    ->limit(28),
                TextColumn::make('service_category')
                    ->label('Service')
                    ->badge(),
                TextColumn::make('status')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'new' => 'info',
                        'in_review' => 'warning',
                        'qualified' => 'success',
                        'converted' => 'success',
                        'closed' => 'gray',
                        'spam' => 'danger',
                        default => 'gray',
                    }),
                TextColumn::make('priority')
                    ->badge()
                    ->color(fn (string $state): string => match ($state) {
                        'urgent' => 'danger',
                        'high' => 'warning',
                        default => 'gray',
                    }),
                TextColumn::make('assignee.name')
                    ->label('Assigned to')
                    ->placeholder('Unassigned'),
                TextColumn::make('created_at')
                    ->dateTime('M j, Y H:i')
                    ->sortable(),
            ])
            ->filters([
                SelectFilter::make('status')
                    ->options(Enquiry::STATUSES),
                SelectFilter::make('priority')
                    ->options(Enquiry::PRIORITIES),
            ])
            ->recordActions([
                \Filament\Actions\EditAction::make(),
            ])
            ->defaultSort('created_at', 'desc')
            ->paginated([25, 50, 100]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListEnquiries::route('/'),
            'edit' => Pages\EditEnquiry::route('/{record}/edit'),
        ];
    }
}
